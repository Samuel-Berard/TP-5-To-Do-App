const express = require('express')
const router = express.Router()
const controller = require('../controller/todo_controller')

router.get('/todos', controller.getAllTodos)
router.get('/todos/:id', controller.getTodoById)
router.post('/todos', controller.createTodo)
router.put('/todos/:id', controller.updateTodo)
router.delete('/todos/:id', controller.deleteTodo)

module.exports = router