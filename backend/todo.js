const express = require('express')
const app = express()
const port = 8080

const cors = require('cors')
app.use(cors({origin: '*'}))
app.use(express.json())

const todoRouter = require('./router/todo_router')
app.use(todoRouter)

app.listen(port, () => console.log('Server listening on port 8080!'))