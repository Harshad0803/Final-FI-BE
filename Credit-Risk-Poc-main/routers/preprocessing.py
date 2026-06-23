from fastapi import APIRouter, HTTPException
from typing import Any, Dict
import pandas as pd

from utils import records_to_df
from utils import detect_column_types, detect_target_candidates, detect_task_type
from preprocessing import build_preprocessing_report, prepare_data

router = APIRouter()


@router.post("/analyze")
def analyze_dataset(records: list[dict]):
    df = records_to_df(records)
    if df.empty:
        raise HTTPException(status_code=400, detail="Empty dataset")
    col_types = detect_column_types(df)
    targets = detect_target_candidates(df)
    sample_target = targets[0] if targets else None
    task = detect_task_type(df[sample_target]) if sample_target else "unknown"
    return {"col_types": col_types, "target_candidates": targets, "task_type": task}


@router.post("/prepare")
def prepare(records: list[dict], target_col: str):
    df = records_to_df(records)
    if target_col not in df.columns:
        raise HTTPException(status_code=400, detail=f"target_col {target_col} not in data")
    col_types = detect_column_types(df)
    X, y, preprocessor, report, feature_names = prepare_data(df, col_types, target_col)
    return {"prep_report": report, "n_rows": len(X), "n_features": len(feature_names)}
