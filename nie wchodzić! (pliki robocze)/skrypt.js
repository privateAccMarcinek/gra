const main = document.querySelector('main')
const timer = document.getElementById('timer')
const refresh = document.getElementById('refresh')
const section = document.querySelector('section')
const prezent = document.getElementById('prezent')

let wiersze = 4
let kolumny = 6

let doWylosowania = []
const obrazyAwersow = Array.from({ length: 12 }, (_, liczba) => {
    const obraz = new Image()
    obraz.src = `./zdjecia/${liczba}.png`
    return obraz
})
const zrodloTyluKarty = './zdjecia/tyl_karty.png'

for (let i = 0; i < 12; i++) {
    doWylosowania.push(i)
    doWylosowania.push(i)
}
for (let i = 0; i < wiersze; i++) {
    for (let j = 0; j < kolumny; j++) {
        const wylosowana = Math.floor(Math.random() * doWylosowania.length)
        const liczba = doWylosowania.splice(wylosowana, 1)[0]
        main.innerHTML += `
            <div class="card" data-value="${liczba}" role="button" tabindex="0"
                 onclick="odkrywanie(this)"
                 onkeydown="if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); odkrywanie(this); }">
                <div class="card-inner">
                     <img class="card-face card-back" src="${zrodloTyluKarty}" alt="Zakryta karta">
                     <img class="card-face card-front" src="${zrodloTyluKarty}" data-face-src="${obrazyAwersow[liczba].src}" alt="Zakryta karta">
                </div>
            </div>`
    }
}

let odwroconych = 0
let karta1 = null
let karta2 = null
let zablokowana = false
let znalezionePary = 0
let czas = 0
let timerInterval = null
let karta
function ustawObrazKarty(karta, odkryta) {
    const obraz = karta.querySelector('.card-front')
    obraz.src = odkryta ? obraz.dataset.faceSrc : zrodloTyluKarty
    obraz.alt = odkryta ? `Karta ${karta.dataset.value}` : 'Zakryta karta'
}

function odkrywanie(karta) {
    if (zablokowana || karta === karta1 || karta.classList.contains('odgadnieta') || karta.classList.contains('is-flipped')) {
        return
    }
    
    if (timerInterval === null) {
        timer.hidden = false
        timerInterval = setInterval(() => {
            czas += 0.01
            timer.textContent = `Czas w sekundach: ${czas.toFixed(2)}`
        }, 10)
    }

    ustawObrazKarty(karta, true)
    karta.classList.add('is-flipped')

    if (odwroconych === 0) {
        karta1 = karta
        odwroconych = 1
        return
    }

    karta2 = karta
    odwroconych = 2

    if (karta1.dataset.value === karta2.dataset.value) {
        karta1.classList.add('odgadnieta')
        karta2.classList.add('odgadnieta')
        karta1.classList.remove('is-flipped')
        karta2.classList.remove('is-flipped')
        znalezionePary += 1
        resetujTure()

        if (znalezionePary === 12) {
            if (localStorage.getItem('ilosc')) {
                localStorage.setItem('ilosc', Number(localStorage.getItem('ilosc')) + 1)
            } else {
                localStorage.setItem('ilosc', 1);
            }
            localStorage.setItem(String('czas'+(localStorage.getItem('ilosc')-1)), czas.toFixed(2))
            clearInterval(timerInterval)
            czasyFunkcja()
            section.hidden = false
            document.body.classList.add('podsumowanie')
            sprawdzenie()
        }
    } else {
        zablokowana = true
        setTimeout(() => {
            const zamykaneKarty = [karta1, karta2]
            zamykaneKarty.forEach(karta => karta.classList.remove('is-flipped'))
            setTimeout(() => {
                zamykaneKarty.forEach(karta => ustawObrazKarty(karta, false))
                resetujTure()
            }, 250)
        }, 500)
    }
}

function resetujTure() {
    odwroconych = 0
    karta1 = null
    karta2 = null
    zablokowana = false
}

function resetujWszystkieCzasy() {
    let iloscCzasow = localStorage.getItem('ilosc')
    let potwierdzenie = confirm('Czy na pewno chcesz usunąć wszystkie czasy?')
    if(potwierdzenie) {
        for (let i = 0; i < iloscCzasow; i++) {
            localStorage.removeItem(String('czas'+i))
        }
        localStorage.removeItem('ilosc')
    }
    czasyFunkcja()
    sprawdzenie()
}

const ol = document.querySelector('ol')
function pobierzCzasy() {
    const iloscCzasow = Number.parseInt(localStorage.getItem('ilosc') || '0', 10)
    let czasy = []
    for (let i = 0; i < iloscCzasow; i++) {
        const czas = Number.parseFloat(localStorage.getItem(`czas${i}`))
        if (Number.isFinite(czas)) {
            czasy.push(czas)
        }
    }
    return czasy.sort((a, b) => a - b)
}

function czasyFunkcja() {
    ol.innerHTML = ''
    const czasy = pobierzCzasy()
    for (let i = 0; i < 5; i++) {
        let li = document.createElement('li')
        if (Number.isFinite(czasy[i])) {
            li.innerText = czasy[i].toFixed(2)+'s'
        } else {
            li.innerText = '---'
        }
        if (i === 0 && li.innerText === '---') {
            li.classList.add('no-time')
        }
        ol.appendChild(li)
    }
}
function sprawdzenie() {
    const czasy = pobierzCzasy()
    prezent.hidden = czasy.length === 0 || czasy[0] >= 80
}
function podpowiedz() {
    alert('\nŻeby zwyciężyć w tej grze, musisz zejść poniżej\n\n80 sekund!')
}
function odpowiedz() {
    alert('\nGRATULACJE!\n\nZwyciężyłaś w tym zadaniu.\nOdpowiedź: 12')
}
