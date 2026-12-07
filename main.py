# 원본 (검토용)
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

class LoginRequest(BaseModel):
    userid: str
    password: str

MOCK_USER = {"userid": "user", "password": "1234"}

@app.post("/login")
def login(request: LoginRequest):
    if request.userid != MOCK_USER["userid"]:
        raise HTTPException(status_code=401, detail="사용자 아이디가 틀렸습니다")
    if request.password != MOCK_USER["password"]:
        raise HTTPException(status_code=401, detail="비밀번호가 틀렸습니다")
    return {"message": "로그인 성공"}
    
@app.get("/health")
def health() -> dict:
    return {"status": "ok"}    
@app.get("/")
def read_root():
    return {"Hello": "World"}

@app.get("/echo")
def echo(echo: str) -> dict:
    return {"echo": echo}


app.mount("/login-ui", StaticFiles(directory=Path(__file__).parent / "login-ui", html=True), name="login-ui")
