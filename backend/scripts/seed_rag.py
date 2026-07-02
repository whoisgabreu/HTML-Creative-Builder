#!/usr/bin/env python3
"""Seed the RAG vector store with INSTRUCOES_IA_v2.md chunks."""
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from services.rag_service import get_rag_service


def main():
    print("Seeding RAG vector store...")
    rag = get_rag_service()
    rag.initialize(force=True)
    print("Done!")


if __name__ == "__main__":
    main()
