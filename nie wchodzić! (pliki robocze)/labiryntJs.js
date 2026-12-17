const ROZMIAR_POLA = 80
let latwe = false
let lokalizacjaGracza = null
let poziom = 0
let graZakonczona = false

function wybórTrudnosci(wybor) {
    latwe = wybor === 1
    document.querySelector('body > div').style.display = 'none'
    document.querySelector('section').style.display = 'block'
    document.querySelector('main').style.display = 'block'
    poziom = 0
    graZakonczona = false
    lokalizacjaGracza = tworzenieTarczy(poziom, tarcze)
}

function tworzenieTarczy(plansza, tarcze) {
    const main = document.querySelector('main')
    main.innerHTML = ''
    const planszaElement = document.createElement('div')
    planszaElement.className = 'plansza'
    const fragment = document.createDocumentFragment()
    let lokalizacjaGracza=[0,0]
    for (let i = 0; i < 14; i++) {
        for (let j=0; j<14; j++) {
            const obrazek = document.createElement('img')
            obrazek.id = `w${i}k${j}`
            obrazek.style.left = `${j * ROZMIAR_POLA}px`
            obrazek.style.top = `${i * ROZMIAR_POLA}px`
            if (tarcze[plansza][i][j] == 1) {
                obrazek.src = './zdjecia/sciana.png'
            }
            if (tarcze[plansza][i][j] == 0) {
                obrazek.src = './zdjecia/sciezka.png'
            }
            if (tarcze[plansza][i][j] == 2) {
                obrazek.src = './zdjecia/gracz.png'
                lokalizacjaGracza = [j,i]
            }
            if (tarcze[plansza][i][j] == 3) {
                obrazek.src = './zdjecia/wyjscie.png'
            }
            fragment.appendChild(obrazek)
        }
    }
    planszaElement.appendChild(fragment)
    main.appendChild(planszaElement)
    aktualizujWidok(lokalizacjaGracza)
    return lokalizacjaGracza
}

function aktualizujWidok(lokalizacjaGracza) {
    const planszaElement = document.querySelector('.plansza')
    const main = document.querySelector('main')
    const [graczX, graczY] = lokalizacjaGracza

    planszaElement.style.transform =
        `translate(${main.clientWidth / 2 - (graczX + 0.5) * ROZMIAR_POLA}px, ${main.clientHeight / 2 - (graczY + 0.5) * ROZMIAR_POLA}px)`

    for (let y = 0; y < 14; y++) {
        for (let x = 0; x < 14; x++) {
            const obrazek = document.querySelector(`#w${y}k${x}`)
            const odlegloscX = Math.abs(x - graczX)
            const odlegloscY = Math.abs(y - graczY)
            const zasieg = latwe ? 2 : 1
            const wZasiegu = odlegloscX <= zasieg && odlegloscY <= zasieg
            if (latwe) {
                document.querySelector('main').style.scale = 2
            } else {
                document.querySelector('main').style.scale = 3
            }
            obrazek.classList.toggle('zakryte', !wZasiegu)
        }
    }
}

function zmianaLokacjiGracza(lokalizacjaGracza, kierunek, tarcze) {
    const ruch = {
        1: [0, -1],
        2: [1, 0],
        3: [0, 1],
        4: [-1, 0]
    }

    const [dx, dy] = ruch[kierunek]
    const nowaX = lokalizacjaGracza[0] + dx
    const nowaY = lokalizacjaGracza[1] + dy

    if (nowaX < 0 || nowaX >= 14 || nowaY < 0 || nowaY >= 14) {
        return lokalizacjaGracza
    }
    const rodzajPola = tarcze[poziom][nowaY][nowaX]
    if (rodzajPola !== 0 && rodzajPola !== 3) {
        return lokalizacjaGracza
    }

    const staraX = lokalizacjaGracza[0]
    const staraY = lokalizacjaGracza[1]
    document.querySelector(`#w${staraY}k${staraX}`).src = './zdjecia/sciezka.png'
    document.querySelector(`#w${nowaY}k${nowaX}`).src = './zdjecia/gracz.png'
    tarcze[poziom][staraY][staraX] = 0
    tarcze[poziom][nowaY][nowaX] = 2

    if (rodzajPola === 3) {
        if (poziom >= tarcze.length - 1) {
            graZakonczona = true
            document.querySelector('.wygrana').hidden = false
            document.body.classList.add('wygrana-aktywna')
            return [nowaX, nowaY]
        }
        poziom += 1
        return tworzenieTarczy(poziom, tarcze)
    }
    const nowaLokacja = [nowaX, nowaY]
    aktualizujWidok(nowaLokacja)
    return nowaLokacja
}



const tarcze = [
    // POZIOM 1 – łatwy
    [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,1,0,0,0,1,0,0,0,0,0,1,1],
        [1,0,1,0,1,0,1,0,1,1,1,0,1,1],
        [1,0,0,3,1,0,1,0,1,0,0,0,1,1],
        [1,1,1,1,1,0,1,0,1,0,1,1,1,1],
        [1,0,0,0,1,0,0,0,1,0,1,0,1,1],
        [1,0,1,0,1,1,1,1,1,0,1,0,1,1],
        [1,0,1,0,0,0,0,0,1,0,1,0,1,1],
        [1,0,1,0,1,1,1,0,1,0,1,0,1,1],
        [1,0,1,2,1,0,0,0,1,0,0,0,1,1],
        [1,0,1,0,1,1,1,1,1,1,1,0,1,1],
        [1,0,1,0,0,0,0,0,0,0,0,0,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],

    // POZIOM 2 – łatwy+
    [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,1,0,0,0,0,0,1,0,0,0,1,1],
        [1,0,1,1,1,0,1,0,1,1,1,0,1,1],
        [1,0,0,0,1,0,1,0,0,0,1,3,1,1],
        [1,1,1,0,1,0,1,1,1,0,1,0,1,1],
        [1,0,0,2,1,0,0,0,1,0,1,0,1,1],
        [1,0,1,1,1,1,1,0,1,0,1,0,1,1],
        [1,0,0,0,0,0,0,0,1,0,1,0,1,1],
        [1,1,1,1,1,1,1,1,1,0,1,0,1,1],
        [1,0,0,0,1,0,0,0,0,0,1,0,1,1],
        [1,0,1,0,1,0,1,1,1,1,1,0,1,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],

    // POZIOM 3 – średni
    [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,1,3,0,0,1,0,0,0,1,1],
        [1,1,1,0,1,0,1,1,1,0,1,0,1,1],
        [1,0,0,0,1,0,0,0,0,0,1,0,1,1],
        [1,0,1,1,1,1,1,1,1,0,1,0,1,1],
        [1,0,1,0,0,0,0,0,1,0,1,0,1,1],
        [1,0,1,0,1,1,1,0,1,1,1,0,1,1],
        [1,2,0,0,1,0,1,0,0,0,1,0,1,1],
        [1,0,1,1,1,0,1,1,1,0,1,0,1,1],
        [1,0,0,0,0,0,0,0,1,0,0,0,1,1],
        [1,0,1,1,1,1,1,0,1,0,1,0,1,1],
        [1,0,0,0,0,0,1,0,0,0,0,0,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],

    // POZIOM 4 – średni
    [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,1,0,0,2,1,0,0,0,0,0,1,1],
        [1,0,1,0,1,0,1,0,1,1,1,0,1,1],
        [1,0,1,0,1,0,0,0,0,0,1,0,1,1],
        [1,0,1,0,1,0,1,0,1,0,1,1,1,1],
        [1,0,1,0,1,0,1,0,1,0,0,0,1,1],
        [1,0,1,0,1,0,1,1,1,1,1,0,1,1],
        [1,0,0,0,1,0,1,3,0,0,0,0,1,1],
        [1,0,1,1,1,0,1,0,1,1,1,1,1,1],
        [1,0,0,0,1,0,0,0,0,0,0,0,1,1],
        [1,0,1,1,1,0,1,1,1,1,1,0,1,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],

    // POZIOM 5 – średni+
    [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,1,2,0,0,0,0,0,0,1,1],
        [1,1,1,0,1,0,1,1,1,1,1,0,1,1],
        [1,0,1,0,1,0,0,0,1,0,0,0,1,1],
        [1,0,1,0,1,0,1,0,1,0,1,0,1,1],
        [1,0,1,0,0,0,0,0,0,0,0,0,1,1],
        [1,0,1,0,1,1,1,1,1,1,1,0,1,1],
        [1,0,0,0,0,0,0,0,0,0,1,0,1,1],
        [1,0,1,1,1,1,1,1,1,0,1,0,1,1],
        [1,0,1,3,1,0,0,0,0,0,1,0,1,1],
        [1,0,1,0,1,0,1,1,1,1,1,0,1,1],
        [1,0,0,0,1,0,0,0,0,0,0,0,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],

    // POZIOM 6 – trudny
    [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,1,0,0,0,0,0,0,0,1,1],
        [1,0,1,0,1,0,1,1,1,0,1,0,1,1],
        [1,0,0,0,0,0,1,0,0,0,1,0,1,1],
        [1,0,1,1,1,0,1,0,1,1,1,0,1,1],
        [1,0,1,0,0,0,1,0,1,0,0,2,1,1],
        [1,0,1,1,1,0,1,0,1,0,1,1,1,1],
        [1,0,0,0,1,0,0,0,1,0,0,0,1,1],
        [1,1,1,0,1,0,1,0,1,1,1,0,1,1],
        [1,3,1,0,1,0,0,0,0,0,1,0,1,1],
        [1,0,1,0,1,1,1,0,1,0,1,0,1,1],
        [1,0,0,0,0,0,0,0,0,0,1,0,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],

    // POZIOM 7 – trudny+
    [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,1,3,0,0,0,0,1,1],
        [1,0,1,0,1,0,1,1,1,1,1,0,1,1],
        [1,0,0,0,0,0,0,0,0,0,1,0,1,1],
        [1,0,1,1,1,1,1,1,1,0,1,0,1,1],
        [1,0,0,0,0,0,0,0,1,0,0,0,1,1],
        [1,0,1,0,1,0,1,0,1,1,1,0,1,1],
        [1,0,1,0,0,0,1,2,0,0,1,0,1,1],
        [1,0,1,1,1,1,1,0,1,0,1,0,1,1],
        [1,0,1,0,0,0,1,0,1,0,1,0,1,1],
        [1,0,1,0,1,0,1,0,1,0,1,0,1,1],
        [1,0,0,0,1,0,0,0,0,0,0,0,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],

    // POZIOM 8 – bardzo trudny
    [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,1,0,0,0,0,0,0,0,0,0,1,1],
        [1,0,1,0,1,0,1,1,1,0,1,0,1,1],
        [1,0,1,0,1,2,0,0,0,0,1,0,1,1],
        [1,0,1,0,1,0,1,0,1,0,1,0,1,1],
        [1,0,0,0,0,0,1,0,1,0,1,0,1,1],
        [1,1,1,1,1,1,1,0,1,0,1,0,1,1],
        [1,0,0,0,0,3,1,0,0,0,0,0,1,1],
        [1,0,1,0,1,0,1,1,1,0,1,0,1,1],
        [1,0,1,0,1,0,0,0,1,0,1,0,1,1],
        [1,0,1,0,1,0,1,1,1,0,1,0,1,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],

    // POZIOM 9 – bardzo trudny+
    [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,1,0,0,0,0,2,0,0,1,1],
        [1,1,1,0,1,0,1,0,1,0,1,0,1,1],
        [1,0,1,0,0,0,1,0,0,0,1,0,1,1],
        [1,0,1,0,1,0,1,0,1,0,1,0,1,1],
        [1,0,0,0,0,0,0,0,1,0,1,0,1,1],
        [1,0,1,1,1,1,1,0,1,0,1,0,1,1],
        [1,0,1,0,0,0,0,0,0,0,0,0,1,1],
        [1,0,1,0,1,0,1,1,1,0,1,0,1,1],
        [1,0,0,0,0,0,1,0,0,0,1,0,1,1],
        [1,0,1,1,1,1,1,0,1,1,1,0,1,1],
        [1,0,0,0,0,0,0,0,0,3,0,0,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],

    // POZIOM 10 – najtrudniejszy
    [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,0,1,0,0,0,1,1],
        [1,1,1,0,1,0,1,0,1,0,1,0,1,1],
        [1,0,1,0,0,3,1,0,0,0,0,0,1,1],
        [1,0,1,1,1,1,1,1,1,1,1,0,1,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,1,1],
        [1,0,1,1,1,0,1,0,1,0,1,0,1,1],
        [1,0,0,0,0,2,0,0,0,0,1,0,1,1],
        [1,0,1,0,1,1,1,1,1,0,1,0,1,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,1,1],
        [1,0,1,0,1,0,1,0,1,1,1,0,1,1],
        [1,0,0,0,1,0,0,0,0,0,0,0,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ]
];


document.addEventListener('keydown', (e) => {
    if (lokalizacjaGracza === null || graZakonczona) {
        return
    }

    if (e.key == 'ArrowUp') {
        e.preventDefault()
        lokalizacjaGracza = zmianaLokacjiGracza(lokalizacjaGracza,1, tarcze, poziom)
    }
    if (e.key == 'ArrowLeft') {
        e.preventDefault()
        lokalizacjaGracza = zmianaLokacjiGracza(lokalizacjaGracza,4, tarcze, poziom)
    }
    if (e.key == 'ArrowDown') {
        e.preventDefault()
        lokalizacjaGracza = zmianaLokacjiGracza(lokalizacjaGracza,3, tarcze, poziom)
    }
    if (e.key == 'ArrowRight') {
        e.preventDefault()
        lokalizacjaGracza = zmianaLokacjiGracza(lokalizacjaGracza,2, tarcze, poziom)
    }
})

window.addEventListener('resize', () => {
    if (lokalizacjaGracza !== null) {
        aktualizujWidok(lokalizacjaGracza)
    }
})

