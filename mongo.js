const mongoose = require('mongoose')
const len = process.argv.length

if (len !== 3 && len !== 5) {
    console.log('input password only or password and content (name + phone number)')
    process.exit(1)
}

const password = process.argv[2]
const url = `mongodb+srv://hanyuxin125_db_user:${password}@cluster0.kq2ohic.mongodb.net/personApp`

mongoose.set('strictQuery', false)

mongoose.connect(url)

const personSchema = new mongoose.Schema({
    name: String,
    number: String,
})

const Person = mongoose.model("Person", personSchema)

if (len === 3) {
    Person.find({}).then(result => {
        console.log('phonebook:')
        result.forEach(person => {
            console.log(person.name, person.number)
        })
        mongoose.connection.close()
    })
} else {
    const name = process.argv[3]
    const number = process.argv[4]
    const person = new Person({
        name: name,
        number: number,
    })
    person.save().then(result => {
        console.log(`added ${name} number ${number} to phonebook,`)
        mongoose.connection.close()
    })
}
