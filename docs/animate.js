function showslidebar(){
    const slidebar = document.querySelector('.slidebar')
    slidebar.style.display = 'flex'
}

function hideslidebar(){
    const slidebar = document.querySelector('.slidebar')
    slidebar.style.display = 'none'
}

const postSlider = document.querySelector('.post-slider')
const postTrack = document.querySelector('.post-track')
const postCards = document.querySelectorAll('.post-track .Card')
const prevBtn = document.querySelector('.prev-btn')
const nextBtn = document.querySelector('.next-btn')
const postSection = document.querySelector('.po')
const toolSection = document.querySelector('.tool')
const toolSeeMore = document.querySelector('.tool-see-more')
const toolCards = document.querySelectorAll('.tool-section .bdr')

if (postSlider && postTrack && postCards.length && prevBtn && nextBtn) {
    let currentIndex = 0
    let swipeStartX = 0
    let swipeEndX = 0
    let isSwiping = false

    function getSliderDetails() {
        const cardWidth = postCards[0].getBoundingClientRect().width
        const trackStyle = window.getComputedStyle(postTrack)
        const gap = parseFloat(trackStyle.gap) || 0
        const visibleCards = Math.max(1, Math.round((postSlider.clientWidth + gap) / (cardWidth + gap)))
        const maxIndex = Math.max(0, postCards.length - visibleCards)

        return { cardWidth, gap, maxIndex }
    }

    function slideTo(index) {
        const { maxIndex } = getSliderDetails()

        currentIndex = Math.min(Math.max(index, 0), maxIndex)
        updatePostSlider()
    }

    function updatePostSlider() {
        const { cardWidth, gap, maxIndex } = getSliderDetails()

        currentIndex = Math.min(currentIndex, maxIndex)
        postTrack.style.transform = `translateX(-${currentIndex * (cardWidth + gap)}px)`
        prevBtn.disabled = currentIndex === 0
        nextBtn.disabled = currentIndex === maxIndex
        postSection?.classList.toggle('show-see-more', currentIndex === maxIndex)
    }

    prevBtn.addEventListener('click', () => {
        slideTo(currentIndex - 1)
    })

    nextBtn.addEventListener('click', () => {
        slideTo(currentIndex + 1)
    })

    postSlider.addEventListener('pointerdown', (event) => {
        if (event.target.closest('.slider-btn')) return

        isSwiping = true
        swipeStartX = event.clientX
        swipeEndX = event.clientX
        postSlider.setPointerCapture(event.pointerId)
    })

    postSlider.addEventListener('pointermove', (event) => {
        if (!isSwiping) return

        swipeEndX = event.clientX
    })

    postSlider.addEventListener('pointerup', () => {
        if (!isSwiping) return

        isSwiping = false
        const swipeDistance = swipeEndX - swipeStartX

        if (Math.abs(swipeDistance) < 50) return
        slideTo(currentIndex + (swipeDistance < 0 ? 1 : -1))
    })

    postSlider.addEventListener('pointercancel', () => {
        isSwiping = false
    })

    window.addEventListener('resize', updatePostSlider)
    updatePostSlider()
}

toolCards.forEach((card) => {
    function toggleToolCard() {
        const isOpen = card.classList.contains('active')

        card.classList.toggle('active')
        card.setAttribute('aria-expanded', String(!isOpen))
    }

    card.addEventListener('click', toggleToolCard)
    card.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return

        event.preventDefault()
        toggleToolCard()
    })
})

if (toolSection && toolSeeMore) {
    toolSeeMore.addEventListener('click', (event) => {
        event.preventDefault()

        const isOpen = toolSection.classList.toggle('show-all-tools')
        toolSeeMore.textContent = isOpen ? 'See Less' : 'See More'
    })
}

const revealGroups = [
    { selector: 'main .po .icon, main .tool .icon', direction: 'up' },
    { selector: 'main .post-track > .Card, main .post-page-grid > .Card', direction: 'scale', stagger: 120 },
    { selector: 'main .tool-section > .bdr', direction: 'scale', stagger: 105 },
    { selector: 'main .intro .image-logo', direction: 'left' },
    { selector: 'main .intro .sublogo, main .intro .about-me', direction: 'right' },
    { selector: 'footer .fot-bar', direction: 'up' }
]

const revealTargets = new Set()

revealGroups.forEach(({ selector, direction, stagger = 0 }) => {
    document.querySelectorAll(selector).forEach((element, index) => {
        element.classList.add('scroll-reveal', `scroll-reveal-${direction}`)
        if (stagger) element.style.setProperty('--reveal-delay', `${Math.min(index * stagger, 340)}ms`)
        revealTargets.add(element)
    })
})

const heroImage = document.querySelector('header .slowgan img')
heroImage?.classList.add('hero-image-enter')
document.querySelector('header .logo')?.classList.add('header-enter-left')
document.querySelector('header .headt > ul')?.classList.add('header-enter-right')
document.querySelectorAll('header .slowgan .text > *').forEach((element, index) => {
    element.classList.add('hero-copy-enter')
    element.style.setProperty('--hero-delay', `${250 + index * 160}ms`)
})

if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return

            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
        })
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' })

    revealTargets.forEach((element) => revealObserver.observe(element))
} else {
    revealTargets.forEach((element) => element.classList.add('is-visible'))
}

document.documentElement.classList.add('motion-ready')
