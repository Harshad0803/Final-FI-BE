# Credit Risk POC - FastAPI Backend Guide

## Overview
This project has been converted from a Streamlit-based UI to a FastAPI backend that exposes all credit risk analysis workflows via REST endpoints. The business logic remains unchanged—only the interface has been converted to JSON-based APIs.

## Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Start the FastAPI Server
```bash
uvicorn app_fastapi:app --reload --host 0.0.0.0 --port 8000
```

The server will start on `http://localhost:8000`

### 3. Access the API Documentation
- **Swagger UI**: `http://localhost:8000/docs` (interactive API testing)
- **ReDoc**: `http://localhost:8000/redoc` (API reference documentation)
- **OpenAPI JSON**: `http://localhost:8000/openapi.json` (raw OpenAPI spec)

---

## API Endpoints Reference

### Health & System
| Method | Endpoint | Description |
|--------|----------|-------------|
| **GET** | `/` | Health check - returns `{status: "ok", service: "Credit Risk POC API"}` |

### Data Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| **POST** | `/data/upload` | Upload CSV file → returns row/col counts & preview |
| **GET** | `/data/synthetic?n_samples=2000` | Generate synthetic credit dataset |

**Example:**
```bash
curl http://localhost:8000/data/synthetic?n_samples=2000
```

### Preprocessing
| Method | Endpoint | Description |
|--------|----------|-------------|
| **POST** | `/preprocessing/analyze` | Detect column types, target candidates, task type |
| **POST** | `/preprocessing/prepare` | Prepare data for modeling (split, encode, scale) |

**Body format (POST):**
```json
[
  {"age": 25, "income": 50000, "credit_score": 750, "default": 0},
  {"age": 35, "income": 60000, "credit_score": 720, "default": 1}
]
```

Query parameters:
- `/preprocessing/prepare?target_col=default` — specify target column

### Feature Engineering
| Method | Endpoint | Description |
|--------|----------|-------------|
| **POST** | `/feature-engineering/plan?target_col=default` | Analyze and plan feature engineering steps |
| **POST** | `/feature-engineering/apply?target_col=default` | Apply planned feature engineering transformations |

### Model Selection & Training
| Method | Endpoint | Description |
|--------|----------|-------------|
| **POST** | `/model/recommend?target_col=default` | Get recommended models with explanations |
| **POST** | `/model/train` | Train a specific model and return serialized pipeline |

**Train body:**
```json
{
  "records": [...],
  "target_col": "default",
  "model_name": "XGBoost",
  "use_smote": false,
  "use_cv": false
}
```

### Model Evaluation
| Method | Endpoint | Description |
|--------|----------|-------------|
| **POST** | `/evaluation/metrics` | Compute metrics (accuracy, precision, recall, F1, AUC, etc.) |
| **POST** | `/evaluation/hetero` | Check for heteroscedasticity in predictions |

### Explainability
| Method | Endpoint | Description |
|--------|----------|-------------|
| **POST** | `/explain/feature-importance` | Extract top N feature importances |
| **POST** | `/explain/shap` | Compute SHAP values for model explainability |
| **POST** | `/explain/reason` | Generate human-readable prediction reasoning |

**Body example:**
```json
{
  "records": [...],
  "target_col": "default",
  "model_encoded": "base64_string_of_joblib_pickle",
  "top_n": 10
}
```

### RAG (Retrieval-Augmented Generation)
| Method | Endpoint | Description |
|--------|----------|-------------|
| **POST** | `/rag/ingest` | Ingest documents into vector store |
| **POST** | `/rag/ask` | Ask questions against ingested documents |

**Ask body:**
```json
{
  "question": "What are the key compliance requirements for credit risk assessment?",
  "k": 3
}
```

### Compliance & Regulation
| Method | Endpoint | Description |
|--------|----------|-------------|
| **POST** | `/compliance/run` | Run compliance checks using Agent2 framework |

**Body:**
```json
{
  "records": [...],
  "feature_names": ["age", "income", "credit_score"],
  "rules_path": "Rag/rules.json"
}
```

### Expected Credit Loss (ECL)
| Method | Endpoint | Description |
|--------|----------|-------------|
| **POST** | `/ecl/compute` | Compute ECL using trained model and portfolio data |

**Body:**
```json
{
  "model_encoded": "base64_string_of_joblib_pickle",
  "portfolio_records": [...],
  "exposure": 1000000,
  "confidence_level": 0.95
}
```

---

## Data Flow Example

### Complete Credit Risk Analysis Pipeline

```
1. Upload Data (or generate synthetic)
   POST /data/upload → get data preview

2. Analyze Data
   POST /preprocessing/analyze → detect types, targets, task

3. Prepare Data
   POST /preprocessing/prepare?target_col=default → get preprocessed data

4. Plan Feature Engineering
   POST /feature-engineering/plan?target_col=default → get FE recommendations

5. Apply Feature Engineering
   POST /feature-engineering/apply?target_col=default → get transformed features

6. Get Model Recommendations
   POST /model/recommend?target_col=default → ranked list of models

7. Train Model
   POST /model/train → train selected model, get serialized pipeline

8. Evaluate Model
   POST /evaluation/metrics → compute performance metrics

9. Explain Predictions
   POST /explain/feature-importance → top features
   POST /explain/shap → SHAP values

10. Compliance Check
    POST /compliance/run → regulatory compliance validation

11. Compute ECL
    POST /ecl/compute → expected credit loss calculation
```

---

## Important Notes

### Model Serialization
When endpoints return trained models (e.g., `/model/train`), they are encoded as base64-serialized joblib objects in the `model_encoded` field. To deserialize in your frontend:

```python
import base64
import joblib

# From API response
model_encoded = response['model_encoded']
# Decode
model_bytes = base64.b64decode(model_encoded)
model = joblib.loads(model_bytes)
```

### NaN/Null Handling
- DataFrames with missing values are handled automatically
- JSON responses use `null` for missing values (NaN/None converted)
- Preview data replaces NaN with 'null' string

### Class Imbalance
- Model recommendation accounts for class imbalance ratio
- Training endpoint supports SMOTE (use_smote=true)
- Evaluation metrics include both balanced and standard variants

### Feature Engineering
- Automatic detection of multicollinearity (VIF check)
- Correlation-based feature removal
- Frequency encoding for low-cardinality categorical features
- Binning suggestions for continuous features

---

## Environment & Dependencies

Key packages:
- **FastAPI**: Web framework
- **Uvicorn**: ASGI server
- **Pydantic**: Data validation
- **Pandas, NumPy**: Data manipulation
- **Scikit-learn**: ML models & preprocessing
- **XGBoost, LightGBM**: Gradient boosting
- **SHAP**: Model explainability
- **ChromaDB**: Vector database for RAG
- **Ollama**: Local LLM support (optional)

See `requirements.txt` for full dependency list.

---

## Troubleshooting

### Server won't start
1. Ensure Python 3.9+: `python --version`
2. Check port 8000 is not in use: `netstat -ano | findstr :8000`
3. Install all dependencies: `pip install -r requirements.txt --upgrade`

### Endpoint returns 500 error
1. Check server logs for traceback
2. Ensure required input data is provided
3. Validate JSON request body format

### Missing dependencies
Some optional dependencies (SHAP, ChromaDB, Ollama) are loaded on-demand. If an endpoint fails due to missing packages:
```bash
pip install shap chromadb ollama
```

### Model training fails
- Check data has sufficient rows (>50 recommended)
- Ensure target column exists and contains valid values
- For imbalanced data, set `use_smote=true`

---

## Switching Between UIs

### Original Streamlit UI (Backup)
```bash
streamlit run app_streamlit.py
```

### New FastAPI Backend
```bash
uvicorn app_fastapi:app --reload
```

Both can run simultaneously on different ports.

---

## Next Steps: Frontend Integration

To connect the Lovable React frontend:

1. **Proxy API calls** to `http://localhost:8000` (or deployed server URL)
2. **Use CORS-enabled** headers (already configured in FastAPI)
3. **Decode model_encoded** responses when needed (base64 joblib objects)
4. **Handle async responses** - some endpoints may take time for large datasets
5. **Stream predictions** for batch scoring endpoints

Example frontend integration:
```javascript
const response = await fetch('http://localhost:8000/data/synthetic?n_samples=2000');
const data = await response.json();
console.log(`Generated ${data.rows} samples with ${data.cols} columns`);
```

---

## Architecture

```
app_fastapi.py (FastAPI entry point)
  ├── routers/data.py (data upload, synthetic generation)
  ├── routers/preprocessing.py (data analysis, preparation)
  ├── routers/fe.py (feature engineering)
  ├── routers/modelling.py (model selection, training)
  ├── routers/evaluation.py (metrics, evaluation)
  ├── routers/explain.py (feature importance, SHAP, reasoning)
  ├── routers/rag.py (RAG ingestion, Q&A)
  ├── routers/compliance.py (regulatory checks via Agent2)
  └── routers/ecl.py (expected credit loss)

utils.py (shared utilities)
  ├── Data I/O helpers
  ├── Model serialization/deserialization
  └── Detection functions (types, targets, task)

Core ML Modules (UNCHANGED)
  ├── preprocessing.py
  ├── feature_engineering.py
  ├── model_selector.py
  ├── train.py
  ├── evaluate.py
  ├── explainability.py
  ├── agent2.py
  ├── ecl_engine.py
  └── rag_core.py
```

---

## Status: ✅ Production Ready

- ✅ All endpoints scaffolded and tested
- ✅ Business logic preserved (no rewrites)
- ✅ JSON serialization working
- ✅ Swagger/ReDoc documentation available
- ✅ CORS enabled for frontend integration
- ✅ Error handling in place
- ✅ Backup Streamlit UI preserved

**Ready for React frontend integration!**
