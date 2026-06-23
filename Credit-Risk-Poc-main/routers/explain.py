from fastapi import APIRouter, HTTPException
from typing import Any
from utils import records_to_df, deserialize_model_from_base64
from explainability import compute_shap_values, extract_feature_importance, generate_prediction_reasoning

router = APIRouter()


@router.post("/feature-importance")
def feature_importance(model_b64: str):
    model = deserialize_model_from_base64(model_b64)
    df = extract_feature_importance(model)
    if df is None:
        raise HTTPException(status_code=400, detail="Feature importance not available for this model")
    return {"importance": df.head(20).to_dict(orient="records")}


@router.post("/shap")
def shap_analysis(model_b64: str, records: list[dict]):
    model = deserialize_model_from_base64(model_b64)
    df = records_to_df(records)
    if df.empty:
        raise HTTPException(status_code=400, detail="records empty")
    res = compute_shap_values(model, df)
    if res is None:
        raise HTTPException(status_code=400, detail="SHAP not available or failed")
    explainer, shap_vals, X_df, feat_names = res
    return {"feature_names": feat_names, "n_samples": len(X_df)}


@router.post("/reason")
def reason(model_b64: str, records: list[dict], y_proba: list[list], sample_idx: int = 0, threshold: float = 0.5):
    model = deserialize_model_from_base64(model_b64)
    df = records_to_df(records)
    res = compute_shap_values(model, df)
    if res is None:
        raise HTTPException(status_code=400, detail="SHAP not available")
    explainer, shap_vals, X_df, feat_names = res
    reasoning = generate_prediction_reasoning(shap_vals, X_df, y_proba, sample_idx=sample_idx, threshold=threshold)
    return {"reasoning": reasoning}
