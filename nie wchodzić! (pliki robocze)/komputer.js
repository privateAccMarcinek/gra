const losujLiczbe = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

const kolory = [
    { nazwa: 'Czerwony', id: 'czerwony', wartosc: 2, hex: '#e35252' },
    { nazwa: 'Zielony', id: 'zielony', wartosc: 7, hex: '#58b36a' },
    { nazwa: 'Niebieski', id: 'niebieski', wartosc: 4, hex: '#4b8fd1' },
    { nazwa: 'Żółty', id: 'zolty', wartosc: 9, hex: '#e0bf49' },
    { nazwa: 'Fioletowy', id: 'fioletowy', wartosc: 5, hex: '#a779d1' },
    { nazwa: 'Biały', id: 'bialy', wartosc: 1, hex: '#f0f0e9' }
]

const etykietyPrzycisku = ['ALARM', 'START', 'STOP', '']
const symbolePrzycisku = ['●', '▲', '■']
const losowePrzyciski = Array.from({ length: 4 }, () => {
    const etykieta = etykietyPrzycisku[losujLiczbe(0, etykietyPrzycisku.length - 1)]
    const kolor = kolory[losujLiczbe(0, kolory.length - 1)]
    const symbol = symbolePrzycisku[losujLiczbe(0, symbolePrzycisku.length - 1)]
    let wartosc

    if (etykieta === 'ALARM') {
        wartosc = 6
    } else if (kolor.id === 'zolty') {
        wartosc = 4
    } else if (symbol === '▲') {
        wartosc = 3
    } else if (etykieta === '') {
        wartosc = 2
    } else {
        wartosc = 1
    }

    return { etykieta, kolor, symbol, wartosc }
})
const przyciskTestowy = document.querySelector('#przyciskTestowy')
przyciskTestowy.innerHTML = losowePrzyciski.map((przycisk, indeks) =>
    `<div class="przycisk-wiersz" aria-label="Przycisk ${indeks + 1}: ${przycisk.kolor.nazwa}, ${przycisk.etykieta || 'bez napisu'}, symbol ${przycisk.symbol}">
        <span class="kolor-przycisku" style="--kolor-przycisku: ${przycisk.kolor.hex}">${przycisk.symbol}</span>
        <span class="etykieta-przycisku">${przycisk.etykieta}</span>
    </div>`
).join('')

const odpowiedzPrzycisk = losowePrzyciski.reduce((suma, przycisk) => suma + przycisk.wartosc, 0)

const wylosowaneKolory = Array.from(
    { length: 5 },
    () => kolory[losujLiczbe(0, kolory.length - 1)]
)
const kafelkiKolorow = document.querySelector('#wylosowaneKolory')
kafelkiKolorow.innerHTML = wylosowaneKolory.map(kolor =>
    `<span class="kafelek-koloru" style="--kolor-kafelka: ${kolor.hex}" aria-label="${kolor.nazwa}"></span>`
).join('')

document.querySelector('#mapaKolorow').innerHTML = kolory.map(kolor =>
    `<span class="wartosc-koloru"><span>${kolor.nazwa}</span><strong>${kolor.wartosc}</strong></span>`
).join('')

const wartosciKolorow = wylosowaneKolory.map(kolor => kolor.wartosc)
const odpowiedzKolory = wartosciKolorow[0] * wartosciKolorow[1]
    + wartosciKolorow[2] * wartosciKolorow[3]
    + wartosciKolorow[4]

const poczatekSekwencji = losujLiczbe(1, 8)
const pierwszyPrzyrost = losujLiczbe(2, 6)
const wzrostPrzyrostu = losujLiczbe(1, 3)
const wartoscSekwencji = indeks => poczatekSekwencji
    + pierwszyPrzyrost * indeks
    + wzrostPrzyrostu * indeks * (indeks - 1) / 2
const liczbySekwencji = Array.from(
    { length: 5 },
    (_, indeks) => wartoscSekwencji(indeks)
)
const odpowiedzSekwencja = wartoscSekwencji(5)
document.querySelector('#sekwencja').textContent = `${liczbySekwencji.join('  ·  ')}  ·  ?`

const odpowiedzi = {
    przycisk: odpowiedzPrzycisk,
    kolory: odpowiedzKolory,
    sekwencja: odpowiedzSekwencja
}

const formularze = [...document.querySelectorAll('.formularz-modulu')]
const postep = document.querySelector('#postep')
const zwyciestwo = document.querySelector('#zwyciestwo')
const wracamDoMenu = document.querySelector('#wracamDoMenu')
let rozwiazaneModuly = 0

wracamDoMenu.addEventListener('click', () => {
    window.location.href = '../OTWÓRZ MNIE.html'
})

zwyciestwo.addEventListener('keydown', event => {
    if (event.key === 'Tab') {
        event.preventDefault()
        wracamDoMenu.focus()
    }
})

formularze.forEach(formularz => {
    formularz.addEventListener('submit', event => {
        event.preventDefault()

        const poleOdpowiedzi = formularz.querySelector('input')
        const komunikat = formularz.querySelector('.informacja')
        const modul = formularz.closest('.modul')
        const odpowiedz = poleOdpowiedzi.valueAsNumber

        if (!Number.isInteger(odpowiedz)) {
            komunikat.textContent = 'Wpisz liczbę całkowitą.'
            poleOdpowiedzi.focus()
            return
        }

        if (odpowiedz !== odpowiedzi[formularz.dataset.modul]) {
            komunikat.textContent = 'To nie ta liczba. Spróbuj ponownie.'
            komunikat.classList.remove('sukces')
            poleOdpowiedzi.select()
            return
        }

        modul.classList.add('rozwiazany')
        poleOdpowiedzi.disabled = true
        formularz.querySelector('button').disabled = true
        komunikat.textContent = 'Dobrze! Moduł rozwiązany.'
        komunikat.classList.add('sukces')
        rozwiazaneModuly += 1
        postep.textContent = `Rozwiązane moduły: ${rozwiazaneModuly}/3`

        if (rozwiazaneModuly === formularze.length) {
            zwyciestwo.hidden = false
            document.body.classList.add('wygrana-aktywna')
            zwyciestwo.focus()
        }
    })
})
