const div = document.querySelector('div')
const section = document.querySelector('section')
const przycisk = document.querySelector('#przycisk')

const audio = new Audio()
audio.preload = 'auto'
let glosnoscUzytkownika = 1
const KLUCZ_NAJLEPSZYCH_WYNIKOW = 'klikanie:najlepszeWyniki'
const KLUCZ_NAGRODY = 'klikanie:nagrodaZdobyta'
let najlepszeWyniki = JSON.parse(localStorage.getItem(KLUCZ_NAJLEPSZYCH_WYNIKOW) || '{}')
let nagrodaZdobyta = localStorage.getItem(KLUCZ_NAGRODY) === 'true'

if (!najlepszeWyniki || typeof najlepszeWyniki !== 'object' || Array.isArray(najlepszeWyniki)) {
    throw new Error('Zapis najlepszych wyników ma nieprawidłowy format.')
}

const piosenki = {
    1: {
        tytul: 'Sto lat!',
        plik: 'stolat-normalized.mp3',
        przesuniecieMs: -150,
        bity: [876, 1523, 2249, 2912, 3604, 4295, 4645, 4996, 5345, 5693, 7240, 7822, 8611, 9353, 10070, 10737, 11107, 11482, 11836, 12224, 13601, 13949, 14300, 15023, 15389, 15728, 16473, 17181, 17548, 17908, 18286, 18625, 21225, 22673, 23426, 24282]
    },
    2: {
        tytul: 'Na jednej z dzikich plaż',
        plik: 'najednejzdzikichplaz-normalized.mp3',
        przesuniecieMs: 0,
        bity: [1493, 1712, 2029, 2203, 2570, 3437, 3632, 3895, 4069, 4386, 4840, 5955, 6414, 6895, 7206, 7368, 7729, 8074, 9081, 9286, 9554, 9770, 10115, 10494, 10988, 11184, 11508, 11696, 12008, 12386, 13098, 13442, 14969, 15317, 16703, 16889, 17191, 17380, 17706, 18656, 18827, 19083, 19288, 19568, 19987, 21171, 21611, 22068, 22474, 22844, 23051, 23411, 24388, 24550, 24855, 25030, 25344, 25771, 26244, 26409, 26672, 26858, 27233, 27593, 28365, 28670, 30246, 30551]
    },
    3: {
        tytul: 'Palma de Mallorca',
        plik: 'palmademallorca-normalized.mp3',
        przesuniecieMs: 0,
        bity: [918, 1067, 1205, 1354, 1531, 1759, 1937, 2175, 2349, 2627, 3159, 3308, 3457, 3604, 3781, 4009, 4174, 4435, 4630, 4907, 5429, 5591, 5734, 5875, 6034, 6278, 6455, 6696, 6891, 7190, 7696, 7859, 7984, 8145, 8310, 8548, 8725, 8973, 9155, 9400, 9988, 10297, 10571, 10831, 11002, 11255, 11451, 11710, 12269, 12538, 12855, 13080, 13255, 13481, 13673, 13951, 14478, 14811, 15112, 15355, 15550, 15800, 15986, 16286, 16701, 16868, 17021, 17170, 17351, 17579, 17765, 18023, 18221, 18498]
    }
}

let bity = []
let czasyDocelowe = []
let klikniecia = []
let nastepnyBit = 0
let graTrwa = false
let wynik
let status
let wybranaPiosenka
let numerWybranejPiosenki
let wskaznikPodpowiedzi
let podpowiedziTimeouty = []
let timeoutResetuPodpowiedzi = null
const panelNagrody = document.querySelector('#panelNagrody')
const zamknijNagrode = document.querySelector('#zamknijNagrode')
const przyciskResetu = document.querySelector('#resetOsiagniec')

function odswiezNajlepszeWyniki() {
    for (const numer of Object.keys(piosenki)) {
        const wynik = document.querySelector(`#najlepszyWynik-${numer} strong`)
        if (!wynik) continue

        const najlepszy = najlepszeWyniki[numer]
        wynik.textContent = Number.isFinite(najlepszy) ? `${najlepszy.toFixed(1)} ms` : 'Brak rekordu'
    }
}

function laczneNajlepszeOdchylenie() {
    let sumaOdchylen = 0
    let sumaKlikniec = 0

    for (const [numer, piosenka] of Object.entries(piosenki)) {
        const najlepszy = najlepszeWyniki[numer]
        if (!Number.isFinite(najlepszy)) return null

        sumaOdchylen += najlepszy * piosenka.bity.length
        sumaKlikniec += piosenka.bity.length
    }

    return sumaOdchylen / sumaKlikniec
}

function sprawdzNagrode() {
    const laczneOdchylenie = laczneNajlepszeOdchylenie()
    if (nagrodaZdobyta || laczneOdchylenie === null || laczneOdchylenie >= 200) return

    nagrodaZdobyta = true
    localStorage.setItem(KLUCZ_NAGRODY, 'true')
    document.querySelector('#wynikLaczny').textContent = `Łączne średnie odchylenie: ${laczneOdchylenie.toFixed(1)} ms`
    panelNagrody.hidden = false
    zamknijNagrode.focus()
    odswiezNajlepszeWyniki()
}

przyciskResetu.addEventListener('click', () => {
    if (!confirm('Czy na pewno chcesz zresetować wszystkie osiągnięcia?')) return

    localStorage.removeItem(KLUCZ_NAJLEPSZYCH_WYNIKOW)
    localStorage.removeItem(KLUCZ_NAGRODY)
    najlepszeWyniki = {}
    nagrodaZdobyta = false
    panelNagrody.hidden = true
    odswiezNajlepszeWyniki()
    if (status) status.textContent = 'Osiągnięcia zostały zresetowane.'
})

zamknijNagrode.addEventListener('click', () => {
    panelNagrody.hidden = true
})

odswiezNajlepszeWyniki()

audio.addEventListener('canplay', () => {
    if (!status || !wybranaPiosenka) return

    status.textContent = 'Muzyka gotowa. Kliknij START, a potem klikaj w każdy bit. Duża podpowiedź pokaże moment.'
    przycisk.disabled = false
})

audio.addEventListener('error', () => {
    if (!status || !wybranaPiosenka) return

    status.textContent = `Nie można wczytać ${wybranaPiosenka.plik}. Sprawdź, czy plik znajduje się w tym samym folderze co klikanie.html.`
    przycisk.disabled = true
    console.error(`Nie można wczytać pliku ${wybranaPiosenka.plik}.`)
})

function piosenka(numer) {
    wybranaPiosenka = piosenki[numer]
    if (!wybranaPiosenka) {
        alert('Ta piosenka nie ma jeszcze przygotowanego trybu klikania.')
        return
    }

    numerWybranejPiosenki = numer
    wyczyscPodpowiedzi()
    audio.pause()
    graTrwa = false
    bity = wybranaPiosenka.bity
    czasyDocelowe = []
    div.style.display = 'none'
    przycisk.style.display = 'block'
    przycisk.disabled = true
    przycisk.value = 'START'

    section.innerHTML = `
        <h1>Wybrana piosenka: <i>${wybranaPiosenka.tytul}</i></h1>
        <p id="statusGry">Wczytywanie muzyki...</p>
        <label class="regulacja-glosnosci" for="suwakGlosnosci">
            Głośność: <output id="poziomGlosnosci">${Math.round(glosnoscUzytkownika * 100)}%</output>
        </label>
        <input id="suwakGlosnosci" type="range" min="0" max="100" step="1" value="${Math.round(glosnoscUzytkownika * 100)}">
        <button id="wskaznikPodpowiedzi" type="button" disabled hidden>CZEKAJ NA SŁOWO</button>
        <p id="wynikGry"></p>
    `

    status = document.querySelector('#statusGry')
    wynik = document.querySelector('#wynikGry')
    wskaznikPodpowiedzi = document.querySelector('#wskaznikPodpowiedzi')
    const suwakGlosnosci = document.querySelector('#suwakGlosnosci')
    const poziomGlosnosci = document.querySelector('#poziomGlosnosci')
    suwakGlosnosci.addEventListener('input', () => {
        glosnoscUzytkownika = Number(suwakGlosnosci.value) / 100
        audio.volume = glosnoscUzytkownika
        poziomGlosnosci.textContent = `${suwakGlosnosci.value}%`
    })
    audio.volume = glosnoscUzytkownika
    audio.src = wybranaPiosenka.plik
    audio.load()
}

przycisk.addEventListener('click', async () => {
    if (bity.length === 0) return

    if (!graTrwa) {
        wyczyscPodpowiedzi()
        klikniecia = []
        nastepnyBit = 0
        wynik.textContent = ''
        audio.currentTime = 0
        przycisk.disabled = true

        czasyDocelowe = bity.map(bit => Math.max(0, bit + wybranaPiosenka.przesuniecieMs))

        try {
            await audio.play()
            graTrwa = true
            przycisk.disabled = false
            wskaznikPodpowiedzi.hidden = false
            wskaznikPodpowiedzi.textContent = 'CZEKAJ NA SŁOWO'
            przycisk.value = 'KLIK!'
            status.textContent = `Klikaj wedle intuicji: 0/${czasyDocelowe.length}. Podpowiedź pokazuje moment.`
            zaplanujPodpowiedz(0)
        } catch (error) {
            przycisk.disabled = false
            przycisk.value = 'START'
            status.textContent = 'Nie udało się odtworzyć pliku audio. Sprawdź plik i spróbuj ponownie.'
            console.error('Nie udało się odtworzyć muzyki:', error)
        }
        return
    }

    if (nastepnyBit >= czasyDocelowe.length) {
        status.textContent = 'Wszystkie słowa kliknięte. Utwór odtwarza się do końca.'
        return
    }

    const czasKlikniecia = audio.currentTime * 1000
    klikniecia.push(Math.abs(czasKlikniecia - czasyDocelowe[nastepnyBit]))
    nastepnyBit += 1
    if (nastepnyBit === czasyDocelowe.length) {
        status.textContent = 'Wszystkie słowa kliknięte. Utwór odtwarza się do końca.'
        przycisk.disabled = true
    } else {
        status.textContent = `Kliknięto: ${nastepnyBit}/${czasyDocelowe.length}`
    }
})

function zaplanujPodpowiedz(indeks) {
    if (!graTrwa || indeks >= czasyDocelowe.length) return

    const pozostalyCzas = czasyDocelowe[indeks] - audio.currentTime * 1000
    if (pozostalyCzas > 20) {
        podpowiedziTimeouty.push(setTimeout(() => zaplanujPodpowiedz(indeks), Math.min(pozostalyCzas, 250)))
        return
    }

    wskaznikPodpowiedzi.textContent = ''
    wskaznikPodpowiedzi.classList.add('klik-podpowiedz')
    clearTimeout(timeoutResetuPodpowiedzi)
    timeoutResetuPodpowiedzi = setTimeout(() => {
        timeoutResetuPodpowiedzi = null
        if (!graTrwa) return

        wskaznikPodpowiedzi.classList.remove('klik-podpowiedz')
        wskaznikPodpowiedzi.textContent = ''
    }, 50)
    zaplanujPodpowiedz(indeks + 1)
}

function wyczyscPodpowiedzi() {
    podpowiedziTimeouty.forEach(timeout => clearTimeout(timeout))
    podpowiedziTimeouty = []
    clearTimeout(timeoutResetuPodpowiedzi)
    timeoutResetuPodpowiedzi = null
    if (wskaznikPodpowiedzi) {
        wskaznikPodpowiedzi.classList.remove('klik-podpowiedz')
        wskaznikPodpowiedzi.textContent = ''
    }
}

audio.addEventListener('ended', () => {
    if (!graTrwa) return
    zakonczGre()
})

function zakonczGre() {
    graTrwa = false
    wyczyscPodpowiedzi()
    audio.pause()
    przycisk.disabled = false
    przycisk.value = 'ZAGRAJ PONOWNIE'
    wskaznikPodpowiedzi.textContent = 'KONIEC UTWORU'

    if (klikniecia.length < czasyDocelowe.length) {
        wynik.innerHTML = `Tryb nieukończony: kliknięto ${klikniecia.length}/${czasyDocelowe.length}.<br>Wynik nie został zapisany.`
        return
    }

    const srednieOdchylenie = klikniecia.reduce((suma, blad) => suma + blad, 0) / klikniecia.length
    const poprzedniNajlepszy = najlepszeWyniki[numerWybranejPiosenki]
    const nowyRekord = !Number.isFinite(poprzedniNajlepszy) || srednieOdchylenie < poprzedniNajlepszy

    if (nowyRekord) {
        najlepszeWyniki[numerWybranejPiosenki] = srednieOdchylenie
        localStorage.setItem(KLUCZ_NAJLEPSZYCH_WYNIKOW, JSON.stringify(najlepszeWyniki))
    }

    const najlepszyWynik = najlepszeWyniki[numerWybranejPiosenki]
    wynik.innerHTML = `Średnie odchylenie: ${srednieOdchylenie.toFixed(2)} ms. <br>Najlepszy wynik: ${najlepszyWynik.toFixed(2)} ms${nowyRekord ? ' — nowy rekord!' : ''}`
    odswiezNajlepszeWyniki()
    sprawdzNagrode()
}
