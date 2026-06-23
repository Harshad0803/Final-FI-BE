from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import importlib
import logging

app = FastAPI(title="Credit Risk POC API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Lazily import routers — if optional heavy deps are missing, app still imports.
ROUTERS = [
    ("routers.data", "/data", ["data"]),
    ("routers.preprocessing", "/preprocessing", ["preprocessing"]),
    ("routers.fe", "/feature-engineering", ["feature-engineering"]),
    ("routers.modelling", "/model", ["model"]),
    ("routers.evaluation", "/evaluation", ["evaluation"]),
    ("routers.explain", "/explain", ["explainability"]),
    ("routers.rag", "/rag", ["rag"]),
    ("routers.compliance", "/compliance", ["compliance"]),
    ("routers.ecl", "/ecl", ["ecl"]),
]

for module_name, prefix, tags in ROUTERS:
    try:
        mod = importlib.import_module(module_name)
        router = getattr(mod, "router", None)
        if router is not None:
            app.include_router(router, prefix=prefix, tags=tags)
    except Exception as e:
        logging.warning(f"Could not include router {module_name}: {e}")


@app.get("/")
def root():
    return {"status": "ok", "service": "Credit Risk POC API"}
