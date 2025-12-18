"use client"

import { useRef, useEffect } from "react"
import Link from "next/link"

type Movie = {
    id: number
    title: string
    description: string
    poster_url: string | null
    genre?: string[] | string
    duration?: number
}

// .D-movie-item from HTML (Modified for Refined Design)
const itemStyles = `
  .D-movie-item {
     display: grid;
     grid-template-columns: 240px 1fr auto;
     gap: 50px;
     align-items: center;
     padding: 30px 0;
     border-top: 1px dashed #ccc;
     opacity: 0;
     transform: translateY(50px);
     transition: opacity 0.8s ease-out, transform 0.8s ease-out;
  }
  .D-movie-item.visible {
     opacity: 1;
     transform: translateY(0);
  }
  @media (max-width: 768px) {
    .D-movie-item {
        grid-template-columns: 1fr;
        gap: 15px;
    }
  }
`

export default function MovieScrollList({ movies }: { movies: Movie[] }) {
    const containerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible")
                        observer.unobserve(entry.target)
                    }
                })
            },
            {
                root: null,
                rootMargin: "0px",
                threshold: 0.1,
            },
        )

        const items = containerRef.current?.querySelectorAll(".D-movie-item")
        items?.forEach((item) => observer.observe(item))

        return () => observer.disconnect()
    }, [movies])

    return (
        <div ref={containerRef} className="D-listings">
            <style jsx global>{itemStyles}</style>

            {movies.map((movie, index) => {
                // Parse genre safely for display
                let genreDisplay = "Unknown"
                try {
                    if (Array.isArray(movie.genre)) genreDisplay = movie.genre.join(", ")
                    else if (typeof movie.genre === 'string') {
                        const parsed = JSON.parse(movie.genre)
                        if (Array.isArray(parsed)) genreDisplay = parsed.join(", ")
                        else genreDisplay = movie.genre
                    }
                } catch { }

                return (
                    <div
                        key={movie.id}
                        className="D-movie-item"
                    >
                        {/* Poster - Fixed Size & Full Color */}
                        <div className="w-[240px] h-[360px] flex-shrink-0 bg-gray-100 overflow-hidden rounded-md shadow-sm">
                            <img
                                src={movie.poster_url || "/placeholder.svg"}
                                alt={movie.title}
                                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                            />
                        </div>

                        {/* Text Content */}
                        <div className="min-w-0">
                            <h3 className="text-[2rem] mb-[5px] font-[300] font-title leading-tight">{movie.title}</h3>
                            <p className="text-[0.9rem] text-[#666] mb-[10px]">
                                上映時間: {movie.duration || "--"}分 | カテゴリ: {genreDisplay}
                            </p>
                            <p className="line-clamp-3 md:line-clamp-none text-gray-800 leading-relaxed">{movie.description}</p>
                        </div>

                        {/* Button */}
                        <Link href={`/movie/${movie.id}`} className="btn-concept-d flex-shrink-0">
                            詳細・予約
                        </Link>
                    </div>
                )
            })}
        </div>
    )
}
