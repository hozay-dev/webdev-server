import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";
import model from "./model";
export default function Lab6(app) {
  app.get("/api/lab6/status", (req, res) => {
    res.json({
      mongo: mongoose.connection.readyState === 1,
      database: mongoose.connection.name,
    });
  });
  const findTodos = async (req, res) => {
    const { completed } = req.query;
    if (completed) {
      const todos = await model.find({ completed: completed === "true" });
      res.json(todos);
      return;
    }
    const todos = await model.find();
    res.json(todos);
  };
  const findTodoById = async (req, res) => {
    const todo = await model.findById(req.params.id);
    res.json(todo);
  };
  const createTodo = async (req, res) => {
    const todo = await model.create({ ...req.body, _id: uuidv4() });
    res.json(todo);
  };
  const updateTodo = async (req, res) => {
    const status = await model.updateOne({ _id: req.params.id }, { $set: req.body });
    res.json(status);
  };
  const deleteTodo = async (req, res) => {
    const status = await model.deleteOne({ _id: req.params.id });
    res.json(status);
  };
  app.get("/api/lab6/todos", findTodos);
  app.get("/api/lab6/todos/:id", findTodoById);
  app.post("/api/lab6/todos", createTodo);
  app.put("/api/lab6/todos/:id", updateTodo);
  app.delete("/api/lab6/todos/:id", deleteTodo);
}
