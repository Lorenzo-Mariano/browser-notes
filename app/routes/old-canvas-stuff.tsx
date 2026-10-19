export default function OldCanvasStuff() {
    // const { images, text } = loaderData;

    // const ref = useRef(null);
    // return <canvas ref={ref} height={600} width={700} />;

    // useEffect(() => {
    //     const canvas = ref.current as HTMLCanvasElement | null;
    //     const ctx = canvas?.getContext("2d");
    //
    //     if (!ctx || !canvas) {
    //         return;
    //     }
    //
    //     // note aight so the stuff is layered... each paint lays on top of the last
    //     // Ig we can set a background like so:
    //
    //     // nvm, its not layered. It's just that painting a pixel, with color 1, then 2,
    //     // makes it take color 2 only, which gave me the impression of layering. I misunderstood.
    //     ctx.fillStyle = "#b6c2d0";
    //     ctx.fillRect(0, 0, 700, 600);
    //     ctx.fillStyle = "rgb(200 0 0)";
    //     ctx.fillRect(10, 10, 50, 50);
    //     ctx.fillStyle = "rgb(0 0 200 / 50%)";
    //     ctx.fillRect(30, 30, 50, 50);
    //
    //     const img = new Image();
    //     img.src = "/sunna.jpg";
    //     // img.width = img.width / 2;
    //     // img.height = img.height / 2;
    //
    //     img.onload = () => {
    //         ctx.drawImage(img, 0, 0);
    //         ctx.scale(0.5, 0.5);
    //         ctx.translate(200, 0);
    //     };
    //
    //     const original = () => {
    //         ctx.drawImage(img, 0, 0);
    //     };
    //
    //     const invert = () => {
    //         ctx.drawImage(img, 0, 0);
    //         const imageData = ctx.getImageData(
    //             0,
    //             0,
    //             canvas.width,
    //             canvas.height,
    //         );
    //         const data = imageData.data;
    //         for (let i = 0; i < data.length; i += 4) {
    //             data[i] = 255 - data[i]; // red
    //             data[i + 1] = 255 - data[i + 1]; // green
    //             data[i + 2] = 255 - data[i + 2]; // blue
    //         }
    //         ctx.putImageData(imageData, 0, 0);
    //     };
    //
    //     const grayscale = () => {
    //         ctx.drawImage(img, 0, 0);
    //         const imageData = ctx.getImageData(
    //             0,
    //             0,
    //             canvas.width,
    //             canvas.height,
    //         );
    //         const data = imageData.data;
    //         for (let i = 0; i < data.length; i += 4) {
    //             const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
    //             data[i] = avg; // red
    //             data[i + 1] = avg; // green
    //             data[i + 2] = avg; // blue
    //         }
    //         ctx.putImageData(imageData, 0, 0);
    //     };
    //
    //     const sepia = () => {
    //         ctx.drawImage(img, 0, 0);
    //         const imageData = ctx.getImageData(
    //             0,
    //             0,
    //             canvas.width,
    //             canvas.height,
    //         );
    //         const data = imageData.data;
    //         for (let i = 0; i < data.length; i += 4) {
    //             let r = data[i], // red
    //                 g = data[i + 1], // green
    //                 b = data[i + 2]; // blue
    //
    //             data[i] = Math.min(
    //                 Math.round(0.393 * r + 0.769 * g + 0.189 * b),
    //                 255,
    //             );
    //             data[i + 1] = Math.min(
    //                 Math.round(0.349 * r + 0.686 * g + 0.168 * b),
    //                 255,
    //             );
    //             data[i + 2] = Math.min(
    //                 Math.round(0.272 * r + 0.534 * g + 0.131 * b),
    //                 255,
    //             );
    //         }
    //         ctx.putImageData(imageData, 0, 0);
    //     };
    //
    //     const inputs = document.querySelectorAll("[name=color]");
    //     for (const input of inputs) {
    //         input.addEventListener("change", (evt) => {
    //             switch (evt.target.value) {
    //                 case "inverted":
    //                     return invert();
    //                 case "grayscale":
    //                     return grayscale();
    //                 case "sepia":
    //                     return sepia();
    //                 default:
    //                     return original();
    //             }
    //         });
    //     }
    // });

    return (
        <div>
            <h1>erm...</h1>

            {/* {text.pages.map((page) => ( */}
            {/*     <span>{page.text}</span> */}
            {/* ))} */}
            {/**/}
            {/* {images.pages.map((page) => ( */}
            {/*     <img src={page.dataUrl} /> */}
            {/* ))} */}
        </div>
    );
}
