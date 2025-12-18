"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"

interface Movie {
  id: number
  title: string
  poster_url: string | null
  genre: string | null
  duration: number | null
}

interface MovieCarouselProps {
  movies: Movie[]
}

export default function MovieCarousel({ movies }: MovieCarouselProps) {
  const [currentMovieIndex, setCurrentMovieIndex] = useState(0)

  const nextMovie = () => {
    setCurrentMovieIndex((prev) => (prev + 1) % movies.length)
  }

  const prevMovie = () => {
    setCurrentMovieIndex((prev) => (prev - 1 + movies.length) % movies.length)
  }

  if (!movies.length) {
    return (
      <section className="py-12 px-6 lg:px-12">
        <h2 className="text-2xl font-bold mb-8">上映中の映画</h2>
        <p className="text-gray-400">映画を読み込み中...</p>
      </section>
    )
  }

  return (
    <section className="py-12 px-6 lg:px-12">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold">上映中の映画</h2>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={prevMovie} className="text-white hover:text-blue-400">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="sm" onClick={nextMovie} className="text-white hover:text-blue-400">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {movies.map((movie) => (
          <Link key={movie.id} href={`/movie/${movie.id}`}>
            <Card className="bg-gray-900 border-gray-800 hover:border-blue-500 transition-all duration-300 cursor-pointer group">
              <CardContent className="p-0">
                <div className="relative overflow-hidden rounded-t-lg">
                  <img
                    src={movie.poster_url || "/placeholder.svg?height=400&width=300"}
                    alt={movie.title}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-white mb-2 text-balance">{movie.title}</h3>
                  <p className="text-sm text-gray-400 mb-1">{movie.genre || "ジャンル未設定"}</p>
                  <p className="text-sm text-gray-500">{movie.duration ? `${movie.duration}分` : "時間未設定"}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  )
}
