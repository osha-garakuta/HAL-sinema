import { Vibrant } from 'node-vibrant/browser'

export type ThemePalette = {
    primary: string
    secondary: string
    muted: string
    accent: string
    background_gradient: string
}

export async function extractPaletteFromImage(imageUrl: string): Promise<ThemePalette | null> {
    try {
        // node-vibrant handles URLs, but CORS might be an issue in browser environment.
        // In server actions/Node environment it's fine.

        const palette = await Vibrant.from(imageUrl).getPalette()

        // Vibrant returns a Palette object with Swatches
        // Swatch: { hex, r, g, b, hsl, population, ... }

        const vibrant = palette.Vibrant?.hex || '#000000'
        const darkVibrant = palette.DarkVibrant?.hex || '#000000'
        const lightVibrant = palette.LightVibrant?.hex || '#ffffff'
        const muted = palette.Muted?.hex || '#666666'

        // Construct a sensible theme
        // Primary: The most vibrant color
        // Secondary: A darker or contrasting vibrant color
        // Accent: A light vibrant color or the muted tone depending on need

        // For gradient: Use Vibrant -> DarkVibrant or Vibrant -> Muted
        const gradient = `linear-gradient(135deg, ${vibrant} 0%, ${darkVibrant} 100%)`

        return {
            primary: vibrant,
            secondary: darkVibrant,
            muted: muted,
            accent: lightVibrant,
            background_gradient: gradient
        }
    } catch (error) {
        console.error("Failed to extract palette:", error)
        return null
    }
}
