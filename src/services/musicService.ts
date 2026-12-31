import { Song, SongTag } from "@/types/music";

const JAMENDO_URL = "https://api.jamendo.com/v3.0"
const JAMENDO_ID = process.env.NEXT_PUBLIC_JAMENDO_CLIENT_ID

const SONG_TAGS: SongTag[] = ["Focus", "Workout", "Relax"]

interface JamendoTrack {
    id: string;
    name: string;
    duration: number;
    artist_id: string;
    artist_name: string;
    album_id: string;
    album_name: string;
    releasedate?: string;
    image: string;
    audio: string;
    musicinfo?: {tags?:{genres?: string[]; vartags?: string[]}}
}

export function mapJamendoTrack(track: JamendoTrack): Song {
    const vartags = track.musicinfo?.tags?.vartags ?? []
    return {
        id: `jamendo-${track.id}`,
        title: track.name,
        artistId: `jamendo-${track.artist_id}`,
        artist: track.artist_name,
        albumId: track.album_id ? `jamendo-${track.album_id}`:"",
        album: track.album_name,
        genre: track.musicinfo?.tags?.genres?.[0] ?? "",
        tags: SONG_TAGS.filter((tag) => vartags.includes(tag.toLowerCase())),
        year: track.releasedate ? Number(track.releasedate.slice(0,4)):0,
        duration: track.duration,
        coverUrl: track.image,
        streamUrl: track.audio,
        playCount: 0,
        lastPlayed: null,
    }
}

export async function fetchJamendoSongs(): Promise<Song[]>{
    if(!JAMENDO_ID) throw new Error("Jamendo client ID is missing");

    const response = await fetch(
        `${JAMENDO_URL}/tracks/?client_id=${JAMENDO_ID}&format=json&limit=20&include=musicinfo`,
    )
    if(!response.ok) throw new Error(`Jamendo error (${response.status})`)

    const body:{
        headers: { status: string; error_message?:string}
        results: JamendoTrack[]
    } = await response.json()

    if(body.headers.status !== "success"){
        throw new Error(`Jamendo error: ${body.headers.error_message}`)
    }
    return body.results.map(mapJamendoTrack)
}