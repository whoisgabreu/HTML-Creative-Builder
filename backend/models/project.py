from pydantic import BaseModel
from typing import Optional, Union
from enum import Enum
import uuid


class ElementType(str, Enum):
    TEXT = "text"
    IMAGE = "image"
    SHAPE = "shape"
    CONTAINER = "container"
    BUTTON = "button"
    GROUP = "group"
    PATH = "path"
    ICON = "icon"
    PASTA = "pasta"


class FilterProps(BaseModel):
    blur: Optional[float] = None
    brightness: Optional[float] = None
    contrast: Optional[float] = None
    grayscale: Optional[float] = None


class ElementBase(BaseModel):
    id: str = ""
    type: ElementType
    frameId: Optional[str] = None
    x: float = 0
    y: float = 0
    width: float = 100
    height: float = 100
    rotation: float = 0
    zIndex: int = 1
    opacity: float = 1
    visible: bool = True
    locked: bool = False
    shadowColor: Optional[str] = None
    shadowBlur: Optional[float] = None
    shadowOffsetX: Optional[float] = None
    shadowOffsetY: Optional[float] = None
    shadowInset: Optional[bool] = None
    filter: Optional[FilterProps] = None
    backdropFilter: Optional[FilterProps] = None
    scale: Optional[float] = None
    skewX: Optional[float] = None
    skewY: Optional[float] = None
    blendMode: Optional[str] = None
    customCSS: Optional[str] = None


class TextElement(ElementBase):
    type: ElementType = ElementType.TEXT
    content: str = "Digite seu texto"
    fontFamily: str = "Inter"
    fontSize: int = 48
    fontWeight: int = 700
    fontStyle: str = "normal"
    color: str = "#000000"
    textAlign: str = "center"
    lineHeight: float = 1.2
    letterSpacing: float = 0
    wrap: Optional[str] = None


class VertexModel(BaseModel):
    x: float = 0
    y: float = 0
    handleIn: Optional[dict] = None
    handleOut: Optional[dict] = None
    type: str = "straight"


class ImageElement(ElementBase):
    type: ElementType = ElementType.IMAGE
    src: str = ""
    borderRadius: float = 0
    vertices: list[VertexModel] = []
    pathData: str = ""


class ShapeElement(ElementBase):
    type: ElementType = ElementType.SHAPE
    shapeType: str = "rect"
    backgroundColor: str = "#3b82f6"
    borderRadius: float = 0
    borderWidth: float = 0
    borderColor: str = "#000000"
    borderStyle: str = "solid"


class ContainerElement(ElementBase):
    type: ElementType = ElementType.CONTAINER
    backgroundColor: str = "#f8fafc"
    borderRadius: float = 8
    borderWidth: float = 1
    borderColor: str = "#e2e8f0"
    borderStyle: str = "solid"
    padding: float = 20
    children: list[str] = []
    overflowHidden: bool = False


class ButtonElement(ElementBase):
    type: ElementType = ElementType.BUTTON
    content: str = "Clique aqui"
    fontFamily: str = "Inter"
    fontSize: int = 18
    fontWeight: int = 600
    color: str = "#ffffff"
    backgroundColor: str = "#3b82f6"
    borderRadius: float = 8
    borderWidth: float = 0
    borderColor: str = "#000000"
    borderStyle: str = "solid"
    textAlign: str = "center"


class GroupElement(ElementBase):
    type: ElementType = ElementType.GROUP
    children: list[str] = []


class PathElement(ElementBase):
    type: ElementType = ElementType.PATH
    pathData: str = ""
    vertices: list[VertexModel] = []
    fillColor: str = "#3b82f6"
    strokeColor: str = "#000000"
    strokeWidth: float = 0


class IconElement(ElementBase):
    type: ElementType = ElementType.ICON
    iconName: str = "Zap"
    size: float = 48
    color: str = "#3b82f6"
    strokeWidth: float = 2


class PastaElement(ElementBase):
    type: ElementType = ElementType.PASTA
    children: list[str] = []
    overflowHidden: bool = False
    backgroundColor: str = "rgba(200, 200, 200, 0.15)"
    borderRadius: float = 8
    borderWidth: float = 2
    borderColor: str = "#94a3b8"
    borderStyle: str = "dashed"
    padding: float = 16
    vertices: list[VertexModel] = []
    pathData: str = ""


ProjectElement = Union[TextElement, ImageElement, ShapeElement, ContainerElement, ButtonElement, GroupElement, PathElement, IconElement, PastaElement]


class CanvasModel(BaseModel):
    width: int = 1080
    height: int = 1080


class FrameModel(BaseModel):
    id: str
    name: str
    x: float = 0
    y: float = 0
    width: int = 1080
    height: int = 1080


class ProjectCreate(BaseModel):
    name: str = "Meu Criativo"
    canvas: CanvasModel = CanvasModel()
    elements: list[ProjectElement] = []
    frames: Optional[list[FrameModel]] = None


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    canvas: Optional[CanvasModel] = None
    elements: Optional[list[ProjectElement]] = None
    frames: Optional[list[FrameModel]] = None


class ProjectResponse(BaseModel):
    id: str
    name: str
    canvas: CanvasModel
    elements: list[ProjectElement]
    frames: Optional[list[FrameModel]] = None
    thumbnail: Optional[str] = None


class TemplateCreate(BaseModel):
    name: str
    category: str = "general"
    projectData: dict


class TemplateResponse(BaseModel):
    id: str
    name: str
    category: str
    projectData: dict
    thumbnail: Optional[str] = None
    created_at: str


class ComponentCreate(BaseModel):
    name: str
    category: str = "general"
    elementData: Union[dict, list]


class ComponentResponse(BaseModel):
    id: str
    name: str
    category: str
    elementData: Union[dict, list]
    thumbnail: Optional[str] = None
    created_at: str
