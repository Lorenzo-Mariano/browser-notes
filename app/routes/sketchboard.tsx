export function meta() {
    return [
        { title: "Browser Notes" },
        { name: "description", content: "Read PDFs and write notes!" },
    ];
}

export default function Sketchboard() {
    return (
        <div className="asdf">
            <iframe
                style={{ width: "100%", height: "80vh", border: "none" }}
                title="PDF"
            />
        </div>
    );
}
