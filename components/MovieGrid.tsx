"use client"

import Link from "next/link"
import { Badge } from "@/components/ui/badge"

type Movie = {
    id: number
    title: string
    description: string
    poster_url: string | null
    genre?: string[] | string
    duration?: number
}

export default function MovieGrid({ movies }: { movies: Movie[] }) {
    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-8">
            {movies.map((movie) => {
                // Parse genre safe
                let genreDisplay = ""
                try {
                    if (Array.isArray(movie.genre)) genreDisplay = movie.genre[0] // Just show first genre for compactness
                    else if (typeof movie.genre === 'string') {
                        const parsed = JSON.parse(movie.genre)
                        if (Array.isArray(parsed)) genreDisplay = parsed[0]
                        else genreDisplay = movie.genre
                    }
                } catch { }

                return (
                    <div key={movie.id} className="flex flex-col group">
                        {/* Poster */}
                        <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-gray-100 mb-4 shadow-sm border border-gray-100">
                            <img
                                src={movie.poster_url || "/placeholder.svg"}
                                alt={movie.title}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                        </div>

                        {/* Content */}
                        <div className="flex flex-col flex-grow">
                            <h3 className="font-bold font-title text-lg leading-tight mb-2 line-clamp-1 group-hover:text-gray-600 transition-colors">
                                {movie.title}
                            </h3>

                            <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                                <span>{movie.duration ? `${movie.duration}分` : "-- min"}</span>
                                {genreDisplay && <Badge variant="outline" className="text-[10px] px-1 py-0 h-5 font-normal">{genreDisplay}</Badge>}
                            </div>

                            {/* Button at the bottom */}
                            <div className="mt-auto">
                                <Link
                                    href={`/movie/${movie.id}`}
                                    className="block w-full text-center py-2 px-4 border-2 border-black text-black font-bold text-sm rounded transition-all hover:bg-black hover:text-white"
                                >
                                    詳細・予約
                                </Link>
                            </div>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
