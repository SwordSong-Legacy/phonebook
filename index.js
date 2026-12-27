require('dotenv').config()

const express = require('express')
const morgan = require('morgan')
const cors = require('cors')
const Person = require('./models/person')
const app = express()

app.use(express.json())
app.use(cors())
app.use(express.static('dist'))
app.set('json spaces', 2)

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

const generateId = () => {
    return String(Math.floor(Math.random() * 10000))
}


app.get('/api/persons', (request, response) => {
    Person.find({}).then(result => {
        response.json(result)
    })
})

app.get('/info', (request, response) => {
    const now = new Date()
    Person.find({}).then(result => {
        response.send(`
            <p>The phonebook has ${result.length} records</p>
            <p>Time: ${now}</p>
        `)
    })
})

app.get('/api/persons/:id', (request, response, next) => {
    Person.findById(request.params.id)
        .then(result => {
            if (result) {
                response.json(result)
            } else {
                response.status(404).end()
            }
        })
        .catch(error => next(error))
})

app.delete('/api/persons/:id', (request, response) => {
    Person.findByIdAndDelete(request.params.id)
        .then(result => {
            if (result) {
                response.status(204).end()
            } else {
                response.status(404).json({error: 'person not found'})
            }
        })
        .catch(error => next(error))
})

app.post('/api/persons', (request, response, next) => {
    const body = request.body
    if (!body.name || !body.number) {
        return response.status(400).json({
            error: 'name and number should not be None'
    })
    }

    const exist = Person.findOne({ name: body.name })
        .then(existPerson => {
            if (existPerson) {
                return response.status(400).json({
                    error: 'name already exists'
                })
            } else {
                const info = new Person({
                    // "id": generateId(),
                    "name": body.name,
                    "number": body.number,
                })

                return info.save().then(savedPerson => {
                    response.json(savedPerson)
                })    
            }
        })
        .catch(error => next(error))
   
})

app.put('/api/persons/:id', (request, response, next) => {
    const { name, number } = request.body 
    Person.findById(request.params.id)
        .then(result => {
            if (!result) {
                return response.status(404).end()
            }
            result.name = name
            result.number = number 
            return result.save().then(updatedPerson => {
                response.json(updatedPerson)
            })
        })
        .catch(error => next(error))
})


const unknownEndpoint = (request, response) => {
    response.status(404).json({ error: 'unknown endpoint' })
}

const errorHandler = (error, request, response, next) => {
    console.error(error.message)
    if (error.name === 'CastError') {
        return response.status(400).send({ error: 'malformatted id'})
    } else if (error.name === 'ValidationError') {
        return response.status(400).json({ error: error.message})
    }

    next(error)
}

app.use(unknownEndpoint)
app.use(errorHandler)


const PORT = process.env.PORT
app.listen(PORT, (error) => {
    if (error) {
        console.error(error)
        return
    } else {
        console.log(`Server running on port ${PORT}`)
    }
})