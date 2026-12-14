import gsap from 'gsap'
import { Flip } from 'gsap/Flip'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

// Único punto de registro de plugins: importar siempre desde aquí.
gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, Flip)

export { gsap, Flip, ScrollTrigger, SplitText, useGSAP }
