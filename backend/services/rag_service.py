import os
import re
import hashlib
from typing import Optional

CHROMA_DIR = os.path.join(os.path.dirname(__file__), "..", "data", "chroma")
INSTRUCOES_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "INSTRUCOES_IA_v3.md")
COMPONENT_BANK_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "COMPONENT_BANK.md")


def _chunk_markdown(text: str) -> list[dict]:
    lines = text.split("\n")
    chunks: list[dict] = []
    current_section = "preamble"
    current_lines: list[str] = []
    current_title = ""

    def flush():
        if current_lines:
            content = "\n".join(current_lines).strip()
            if content:
                chunk_id = hashlib.md5(content.encode()).hexdigest()[:12]
                chunks.append({
                    "id": chunk_id,
                    "section": current_section,
                    "title": current_title,
                    "content": content,
                })

    for line in lines:
        h2_match = re.match(r"^##\s+(.+)", line)
        if h2_match:
            flush()
            current_title = h2_match.group(1).strip()
            current_section = re.sub(r'[^a-zA-Z0-9]+', '_', current_title).lower().strip('_')
            current_lines = [line]
        else:
            current_lines.append(line)

    flush()
    return chunks


class RAGService:
    _instance = None

    def __init__(self):
        self.ready = False
        self.chunks: list[dict] = []
        self.embeddings_model = None
        self.collection = None

    def initialize(self, force: bool = False):
        if self.ready and not force:
            return

        try:
            from sentence_transformers import SentenceTransformer
            import chromadb
        except ImportError:
            print("WARNING: sentence-transformers or chromadb not installed. RAG disabled.")
            return

        os.makedirs(CHROMA_DIR, exist_ok=True)

        self.embeddings_model = SentenceTransformer("all-MiniLM-L6-v2")

        client = chromadb.PersistentClient(path=CHROMA_DIR)

        try:
            self.collection = client.get_collection("instrucoes_ia")
            count = self.collection.count()
            if count == 0:
                client.delete_collection("instrucoes_ia")
                self.collection = client.create_collection("instrucoes_ia")
                self._seed()
            else:
                self.chunks = []
        except Exception:
            self.collection = client.create_collection("instrucoes_ia")
            self._seed()

        self.ready = True
        print(f"RAG initialized with {self.collection.count()} chunks")

    def _seed(self):
        chunks = []

        if os.path.exists(INSTRUCOES_PATH):
            with open(INSTRUCOES_PATH, "r", encoding="utf-8") as f:
                text = f.read()
            chunks = _chunk_markdown(text)
            print(f"  Loaded {len(chunks)} chunks from INSTRUCOES_IA_v3.md")
        else:
            print(f"WARNING: {INSTRUCOES_PATH} not found. Skipping instructions.")

        if os.path.exists(COMPONENT_BANK_PATH):
            with open(COMPONENT_BANK_PATH, "r", encoding="utf-8") as f:
                text = f.read()
            component_chunks = _chunk_markdown(text)
            for c in component_chunks:
                c["section"] = f"component_{c['section']}"
                c["title"] = f"[COMPONENTE] {c['title']}"
            chunks.extend(component_chunks)
            print(f"  Loaded {len(component_chunks)} chunks from COMPONENT_BANK.md")
        else:
            print(f"WARNING: {COMPONENT_BANK_PATH} not found. Skipping component bank.")

        if not chunks:
            print("WARNING: No content to seed RAG.")
            return

        self.chunks = chunks

        ids = [c["id"] for c in chunks]
        documents = [c["content"] for c in chunks]
        metadatas = [{"section": c["section"], "title": c["title"]} for c in chunks]

        embeddings = self.embeddings_model.encode(documents, show_progress_bar=False).tolist()

        self.collection.add(
            ids=ids,
            documents=documents,
            metadatas=metadatas,
            embeddings=embeddings,
        )
        print(f"Seeded RAG with {len(chunks)} total chunks ({len([c for c in chunks if c['section'].startswith('component_')])} from component bank)")

    def query(self, query_text: str, top_k: int = 5) -> list[dict]:
        if not self.ready or not self.collection:
            return []

        query_embedding = self.embeddings_model.encode([query_text], show_progress_bar=False).tolist()[0]

        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k,
        )

        items = []
        for i in range(len(results["ids"][0])):
            items.append({
                "id": results["ids"][0][i],
                "section": results["metadatas"][0][i].get("title", results["metadatas"][0][i].get("section", "")),
                "content": results["documents"][0][i],
                "score": float(1 - results["distances"][0][i]) if results.get("distances") else 0.0,
            })
        return items

    def get_section(self, section_name: str) -> list[dict]:
        if not self.ready or not self.collection:
            return []

        results = self.collection.get(
            where={"section": section_name},
        )
        items = []
        for i in range(len(results["ids"])):
            items.append({
                "id": results["ids"][i],
                "section": results["metadatas"][i].get("title", section_name),
                "content": results["documents"][i],
                "score": 1.0,
            })
        return items


_service: Optional[RAGService] = None


def get_rag_service() -> RAGService:
    global _service
    if _service is None:
        _service = RAGService()
    return _service
