const express = require('express')
const morgan = require('morgan')
const cors = require('cors')
const app = express()

app.use(express.json())
app.use(cors())
app.use(express.static('dist'))

morgan.token('body', (request) => {
    console.log(typeof request.body)
    console.log(request.body)
    console.log(JSON.stringify(request.body))
    if (request.method == 'POST') {
        return JSON.stringify(request.body)
    } else {
        return ''
    }
})

app.use(morgan(':method :url :status :res[content-length] - :response-time ms :body'))

let phonebook = [
    { 
      "id": "1",
      "name": "Arto Hellas", 
      "number": "040-123456"
    },
    { 
      "id": "2",
      "name": "Ada Lovelace", 
      "number": "39-44-5323523"
    },
    { 
      "id": "3",
      "name": "Dan Abramov", 
      "number": "12-43-234345"
    },
    { 
      "id": "4",
      "name": "Mary Poppendieck", 
      "number": "39-23-6423122"
    }
]

const generateId = () => {
    return String(Math.floor(Math.random() * 10000))
}


app.get('/api/persons', (request, response) => {
    response.json(phonebook)
})

app.get('/info', (request, response) => {
    const cnt = phonebook.length
    const now = new Date()
    response.send(`
        <p>Phonebook has info for ${cnt} people</p> 
        <p>${now}</p>`
    )
})

app.get('/api/persons/:id', (request, response) => {
    const id = request.params.id
    const info = phonebook.find(n => n.id == id)
    if (info) {
        response.json(info)
    } else {
        response.status(404).end()
    }
})

app.delete('/api/persons/:id', (request, response) => {
    const id = request.params.id
    phonebook = phonebook.filter(n => n.id != id)
    response.status(204).end()
})

app.post('/api/persons', (request, response) => {
    const body = request.body
    if (!body.name || !body.number) {
        return response.status(400).json({
            error: 'name and number should not be None'
    })
    }

    const exist = phonebook.find(n => n.name == body.name)
    if (exist) {
        return response.status(400).send("name already exists")
    }

    const info = {
        "id": generateId(),
        "name": body.name,
        "number": body.number
    }

    phonebook = phonebook.concat(info)
    response.json(info)
})

const PORT = process.env.PORT || 8080
app.listen(PORT, (error) => {
    if (error) {
        console.error(error)
        return
    } else {
        console.log(`Server running on port ${PORT}`)
    }
})