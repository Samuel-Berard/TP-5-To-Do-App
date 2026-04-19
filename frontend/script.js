const apiUrl = 'http://localhost:8080/todos'

const todoInput = document.querySelector('#todo-input')
const addBtn = document.querySelector('#add-btn')
const refreshBtn = document.querySelector('#refresh-btn')
const todoList = document.querySelector('#todo-list')
const statusNode = document.querySelector('#status')

const setStatus = (message, isError = false) => {
    statusNode.textContent = message
    statusNode.classList.toggle('error', isError)
}

const request = async (url, options = {}) => {
    const response = await fetch(url, options)
    let payload = null

    try {
        payload = await response.json()
    } catch (error) {
        payload = null
    }

    if (!response.ok) {
        const errorMessage = payload && payload.message ? payload.message : 'Request failed'
        throw new Error(errorMessage)
    }

    return payload
}

const renderTodos = (todos) => {
    todoList.innerHTML = ''

    if (!todos.length) {
        const emptyItem = document.createElement('li')
        emptyItem.textContent = 'No tasks yet.'
        todoList.appendChild(emptyItem)
        return
    }

    todos.forEach((todo) => {
        const item = document.createElement('li')
        item.className = 'todo-item'

        const checkbox = document.createElement('input')
        checkbox.type = 'checkbox'
        checkbox.checked = todo.completed
        checkbox.addEventListener('change', async () => {
            try {
                await updateTodo(todo.id, { completed: checkbox.checked })
                await loadTodos('Todo updated')
            } catch (error) {
                checkbox.checked = !checkbox.checked
                setStatus(error.message, true)
            }
        })

        const title = document.createElement('span')
        title.className = `todo-title${todo.completed ? ' done' : ''}`
        title.textContent = todo.title

        const actions = document.createElement('div')
        actions.className = 'todo-actions'

        const editBtn = document.createElement('button')
        editBtn.textContent = 'Edit'
        editBtn.className = 'secondary'
        editBtn.addEventListener('click', async () => {
            const newTitle = window.prompt('New title', todo.title)

            if (newTitle === null) {
                return
            }

            try {
                await updateTodo(todo.id, { title: newTitle })
                await loadTodos('Todo updated')
            } catch (error) {
                setStatus(error.message, true)
            }
        })

        const deleteBtn = document.createElement('button')
        deleteBtn.textContent = 'Delete'
        deleteBtn.className = 'delete'
        deleteBtn.addEventListener('click', async () => {
            try {
                await request(`${apiUrl}/${todo.id}`, { method: 'DELETE' })
                await loadTodos('Todo deleted')
            } catch (error) {
                setStatus(error.message, true)
            }
        })

        actions.append(editBtn, deleteBtn)
        item.append(checkbox, title, actions)
        todoList.appendChild(item)
    })
}

const loadTodos = async (successMessage = '') => {
    try {
        const todos = await request(apiUrl)
        renderTodos(todos)

        if (successMessage) {
            setStatus(successMessage)
        } else {
            setStatus('Todos loaded')
        }
    } catch (error) {
        setStatus(error.message, true)
    }
}

const createTodo = async () => {
    const title = todoInput.value.trim()

    if (!title) {
        setStatus('Title is required', true)
        return
    }

    try {
        await request(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title })
        })
        todoInput.value = ''
        await loadTodos('Todo created')
    } catch (error) {
        setStatus(error.message, true)
    }
}

const updateTodo = (id, payload) => {
    return request(`${apiUrl}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
}

addBtn.addEventListener('click', createTodo)
refreshBtn.addEventListener('click', () => loadTodos('Todos refreshed'))
todoInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        createTodo()
    }
})

loadTodos()