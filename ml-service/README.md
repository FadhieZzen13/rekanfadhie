# Rekan ML Service

Python FastAPI microservice for AI/ML features including sentiment analysis and mentor matching optimization.

## Features

- Sentiment Analysis for feedback and messages
- Mentor-Student Matching Algorithm (cosine similarity)
- Intent Recognition for chatbot
- Natural Language Processing

## Tech Stack

- **Framework**: FastAPI
- **ML/AI**: Transformers, scikit-learn, NLTK
- **Database**: Direct connection to PostgreSQL (read-only)
- **Deployment**: Docker

## Setup

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run server
uvicorn main:app --reload --port 8000
```

## API Endpoints

### Sentiment Analysis
```
POST /sentiment/analyze
Body: { "text": "This mentor is amazing!" }
Response: {
  "sentiment": "positive",
  "score": 0.95,
  "keywords": ["amazing", "mentor"]
}
```

### Matching Score
```
POST /matching/score
Body: {
  "student_profile": {...},
  "mentor_profile": {...}
}
Response: {
  "score": 85,
  "factors": {...}
}
```

## Docker

```bash
docker build -t rekan-ml-service .
docker run -p 8000:8000 rekan-ml-service
```
