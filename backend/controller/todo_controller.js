const fs = require('fs')
const path = require('path')

const dataFilePath = path.join(__dirname, '..', 'data.json')

const readData = () => {
    const fileContent = fs.readFileSync(dataFilePath, 'utf-8')
    return JSON.parse(fileContent)
}

const writeData = (data) => {
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2), 'utf-8')
}

const getAllTodos = (req, res) => {
    const data = readData()
    return res.status(200).json(data.todos)
}

const getTodoById = (req, res) => {
    const id = parseInt(req.params.id, 10)
    const data = readData()
    const todo = data.todos.find((item) => item.id === id)

    if (!todo) {
        return res.status(404).json({ message: 'Todo not found' })
    }

    return res.status(200).json(todo)
}

const createTodo = (req, res) => {
    const { title } = req.body

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
        return res.status(400).json({ message: 'Title is required' })
    }

    const data = readData()
    const nextId = data.todos.length ? Math.max(...data.todos.map((item) => item.id)) + 1 : 1

    const newTodo = {
        id: nextId,
        title: title.trim(),
        completed: false
    }

    data.todos.push(newTodo)
    writeData(data)

    return res.status(201).json({ message: 'Todo created', todo: newTodo })
}

const updateTodo = (req, res) => {
    const id = parseInt(req.params.id, 10)
    const { title, completed } = req.body

    if (title === undefined && completed === undefined) {
        return res.status(400).json({ message: 'At least one field (title or completed) is required' })
    }

    if (title !== undefined && (typeof title !== 'string' || title.trim().length === 0)) {
        return res.status(400).json({ message: 'Title must be a non-empty string' })
    }

    if (completed !== undefined && typeof completed !== 'boolean') {
        return res.status(400).json({ message: 'Completed must be a boolean' })
    }

    const data = readData()
    const todoIndex = data.todos.findIndex((item) => item.id === id)

    if (todoIndex === -1) {
        return res.status(404).json({ message: 'Todo not found' })
    }

    if (title !== undefined) {
        data.todos[todoIndex].title = title.trim()
    }

    if (completed !== undefined) {
        data.todos[todoIndex].completed = completed
    }

    writeData(data)

    return res.status(200).json({ message: 'Todo updated', todo: data.todos[todoIndex] })
}

const deleteTodo = (req, res) => {
    const id = parseInt(req.params.id, 10)
    const data = readData()
    const todoIndex = data.todos.findIndex((item) => item.id === id)

    if (todoIndex === -1) {
        return res.status(404).json({ message: 'Todo not found' })
    }

    const removedTodo = data.todos.splice(todoIndex, 1)[0]
    writeData(data)

    return res.status(200).json({ message: 'Todo deleted', todo: removedTodo })
}

module.exports = {
    getAllTodos,
    getTodoById,
    createTodo,
    updateTodo,
    deleteTodo
}
