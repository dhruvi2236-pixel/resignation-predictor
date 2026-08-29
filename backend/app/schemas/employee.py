from pydantic import BaseModel


class EmployeeBase(BaseModel):
    employee_id: int | None = None
    department: str | None = None
    gender: str | None = None
    age: int | None = None


class EmployeeResponse(EmployeeBase):
    class Config:
        orm_mode = True
