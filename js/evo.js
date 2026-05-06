const WIDTH = 45
const HEIGHT = 30
const JUNGLE = [ 15, 10, 10, 10 ]
const PLANT_ENERGY = 80
const REPRODUCTION_ENERGY = 200

let plants = new Set()

const makeAnimal = (x, y, energy, dir) => ({x, y, energy, dir, genes: Array.from({length: 8}, () => 1 + Math.floor(Math.random() * 10))})

let animals = [
  makeAnimal(Math.floor(WIDTH/2), Math.floor(HEIGHT/2), 1000, 0)
]

const posKey = (x, y) => `${x},${y}`

const randomPlant = (left, top, width, height) => {
  const px = left + Math.floor(Math.random() * width)
  const py = top + Math.floor(Math.random() * height)
  plants.add(posKey(px, py))
}

const addPlants = () => {
  randomPlant(0, 0, WIDTH, HEIGHT)
  randomPlant(...JUNGLE)
}

const move = animal => {
  const dx = [-1, 0, 1, 1, 1, 0, -1, -1]
  const dy = [-1, -1, -1, 0, 1, 1, 1, 0]
  animal.x = (animal.x + dx[animal.dir] + WIDTH)%WIDTH
  animal.y = (animal.y + dy[animal.dir] + HEIGHT)%HEIGHT
  animal.energy--
}

const turn = animal => {
  const total = animal.genes.reduce((a, b) => a + b)
  let r = Math.floor(Math.random() * total)
  for (let i = 0; i < animal.genes.length; i++) {
    r -= animal.genes[i]
    if (r < 0) {
      animal.dir = (animal.dir+i)%8
      break
    }
  }
}

const eat = animal => {
  const key = posKey(animal.x, animal.y)
  if (plants.has(key)) {
    animal.energy += PLANT_ENERGY
    plants.delete(key)
  }
}

const reproduce = animal => {
  if (animal.energy >= REPRODUCTION_ENERGY) {
    animal.energy >>= 1
    const offspring = JSON.parse(JSON.stringify(animal))
    const mutation = Math.floor(Math.random() * 8)
    offspring.genes[mutation] = Math.max(1, offspring.genes[mutation] + Math.floor(Math.random() * 3) - 1)
    animals.push(offspring)
  }
}

const updateWorld = () => {
  animals = animals.filter(a => a.energy > 0)
  animals.forEach(animal => {
    turn(animal)
    move(animal)
    eat(animal)
    reproduce(animal)
  })
  addPlants()
}

const drawWorld = ctx => {
  ctx.clearRect(0, 0, WIDTH * 10, HEIGHT * 10)
  plants.forEach(key => {
    const [x, y] = key.split(",").map(Number)
    ctx.fillStyle = "green"
    ctx.fillRect(x*10, y*10, 10, 10)
  })
  animals.forEach(({x, y}) => {
    ctx.fillStyle = "red"
    ctx.fillRect(x*10, y*10, 10, 10)
  })
}

const loop = (ctx) => {
  updateWorld()
  drawWorld(ctx)
  requestAnimationFrame(() => loop(ctx))
}

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("sim")
  canvas.width = WIDTH * 10
  canvas.height = HEIGHT * 10
  const ctx = canvas.getContext("2d")
  loop(ctx)
})
