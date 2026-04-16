const pdfInput = document.getElementById('pdf-input');
const fileName = document.getElementById('file-name');
const convertBtn = document.getElementById('convert-btn');
const outputGallery = document.getElementById('output-gallery');
const progressBar = document.getElementById('progress-bar');
const progressContainer = document.getElementById('progress-bar-container');
const statusText = document.getElementById('status');

// PDF.js Worker setup
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

pdfInput.onchange = () => {
    if (pdfInput.files[0]) fileName.innerText = pdfInput.files[0].name;
};

convertBtn.onclick = async () => {
    const file = pdfInput.files[0];
    if (!file) return alert("Pehle PDF select karein!");

    // Reset UI
    outputGallery.innerHTML = "";
    progressContainer.style.display = "block";
    statusText.innerText = "PDF read ho rahi hai...";

    const reader = new FileReader();
    reader.readAsArrayBuffer(file);

    reader.onload = async function() {
        const pdfData = new Uint8Array(this.result);
        const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;
        const totalPages = pdf.numPages;

        for (let i = 1; i <= totalPages; i++) {
            // Status Update
            statusText.innerText = `Processing Page ${i} of ${totalPages}...`;
            let percent = Math.round((i / totalPages) * 100);
            progressBar.style.width = percent + "%";
            progressBar.innerText = percent + "%";

            // Page Render Logic
            const page = await pdf.getPage(i);
            const scale = 2.0; // Quality factor
            const viewport = page.getViewport({ scale });
            
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            await page.render({ canvasContext: context, viewport: viewport }).promise;

            // Convert Canvas to Image URL
            const imgUrl = canvas.toDataURL('image/jpeg', 0.9);

            // Create UI Card
            createImageCard(imgUrl, i);
        }

        statusText.innerText = "Conversion Complete! ✅";
        progressBar.innerText = "Finished";
    };
};

function createImageCard(url, pageNum) {
    const div = document.createElement('div');
    div.className = 'page-card';
    div.innerHTML = `
        <img src="${url}">
        <p>Page ${pageNum}</p>
        <a href="${url}" download="page_${pageNum}.jpg" class="download-btn">Download JPG</a>
    `;
    outputGallery.appendChild(div);
}

document.getElementById('clear-btn').onclick = () => {
    location.reload();
};