import { useEffect, useState, type FormEvent } from 'react'

interface Photo {
    id: string;
    url: string;
    eventId: string;
    ticketNum?: string;

}

interface UploaderProps {
    eventId: string;
}

function Uploader({ eventId }: UploaderProps) {
    const PLACEHOLDER_TICKET_NUM: number = Math.round(Math.random() * 1000);
    const [photos, setPhotos] = useState<Photo[]>([])
    const [error, setError] = useState<string | null>(null)
    const [files, setFiles] = useState<FileList>();

    useEffect(() => {
        fetch(`${import.meta.env.VITE_API_URL}/api/photos?eventId=${eventId}`)
            .then((res) => res.json())
            .then(setPhotos)
            .catch((err) => setError(String(err)))
    }, [eventId])

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const data = new FormData();

        if (!files || files.length < 1) return;

        const filesArr = Array.from(files);

        filesArr.forEach((file) => {
            data.append("photos", file);
        })

        try {
            const res = await fetch(
                new URL(`/api/photos/${eventId}?ticketNum=${PLACEHOLDER_TICKET_NUM}`, import.meta.env.VITE_API_URL),
                {
                    method: "POST",
                    body: data,
                }
            );

            if (res.ok) {
                setPhotos([...photos, ...await (res.json())]);
            }
        } catch (e) {
            console.log(e);
        }
    }

    return (
        <div>
            <h1>Photos</h1>
            {error && <p>Error: {error}</p>}
            <form onSubmit={handleSubmit}>
                <input type='file' multiple onChange={(e) => e.target.files && setFiles(e.target.files)} />
                <button type="submit">Upload Photos</button>
            </form>
            <ul>
                {photos.map((photo) => (
                    <li key={photo.id}>

                        <img className='small-photo' src={`${new URL(`/api/photos/${photo.id}`, import.meta.env.VITE_API_URL)}`} alt="" />

                    </li>
                ))}
            </ul>
        </div>
    )
}

export default Uploader;
