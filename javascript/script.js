const fileInput = document.getElementById('fileInput');
const gerarBtn = document.getElementById('gerarBtn');
const previewContainer = document.getElementById('previewContainer');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const removerImagemBtn = document.getElementById('removerImagem');

let fileSelecionado = null;
let previewUrl = null;

fileInput.addEventListener("change", (event) => {

    fileSelecionado = event.target.files[0];

    if (!fileSelecionado) return;

    if(fileSelecionado.size > 5 * 1024 * 1024) {
        alert("O arquivo selecionado é muito grande. Escolha um arquivo menor que 5MB.");
        fileInput.value = '';
        return;
    }

    if(!fileSelecionado.type.startsWith("image/")) {
        alert("O arquivo selecionado não é uma imagem.");
        fileInput.value = '';
        return;
    }

    if(previewUrl){
        URL.revokeObjectURL(previewUrl);
    }

    previewUrl = URL.createObjectURL(fileSelecionado);

    gerarBtn.disabled = false;
    removerImagemBtn.style.display = 'flex';

 
    previewContainer.innerHTML = '';


    const img = document.createElement('img');
    img.src = previewUrl;

    previewContainer.appendChild(img);
});

removerImagemBtn.addEventListener('click', () => {

   
    if(previewUrl){
        URL.revokeObjectURL(previewUrl);
        previewUrl = null;
    }

    fileSelecionado = null;

    gerarBtn.disabled = true;

    previewContainer.innerHTML = `
    <p class="selecione">
        Toque para adicionar foto do atleta
    </p>
    
    `

    fileInput.value = '';

    removerImagemBtn.style.display = 'none';
});

gerarBtn.addEventListener("click", () => {

    if(!fileSelecionado) return;

    const imgUsuario = new Image();
    const imgTemplate = new Image();

     imgTemplate.onerror = () => {
        alert("Erro ao carregar o template. Por favor, tente novamente mais tarde.");
        fileInput.value = '';
        return;
    }
    
    imgUsuario.onerror = () => {
        alert("Erro ao carregar a imagem selecionada. Por favor, escolha outra imagem.");
        fileInput.value = '';
        return;
    }

    imgTemplate.crossOrigin = "anonymous";
    imgUsuario.crossOrigin = "anonymous";

    imgTemplate.onload = () => {

        imgUsuario.onload = () => {

            canvas.width = imgTemplate.width;
            canvas.height = imgTemplate.height;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const proporcao = canvas.width / 400;

            let larguraFoto = 190 * proporcao;
            let alturaFoto = 250 * proporcao;

            let x = (canvas.width - larguraFoto) / 2;
            let y = (canvas.height * 0.52) - (alturaFoto / 2);

            const imgRatio = imgUsuario.width / imgUsuario.height;
            const canvasRatio = larguraFoto / alturaFoto;

            let sx = 0;
            let sy = 0;
            let sw = imgUsuario.width;
            let sh = imgUsuario.height;

            if(imgRatio > canvasRatio){

                const novaAltura = imgUsuario.width / imgRatio;

                y = y + (alturaFoto - novaAltura) / 2;

                alturaFoto = novaAltura;

            } else {

                const novaLargura = alturaFoto * imgRatio;

                x = x + (larguraFoto - novaLargura) / 2;

                larguraFoto = novaLargura;
            }

        
            ctx.drawImage(imgTemplate, 0, 0);

          
            ctx.drawImage(
                imgUsuario,
                sx,
                sy,
                sw,
                sh,
                x,
                y,
                larguraFoto,
                alturaFoto
            );

           
            const link = document.createElement("a");

            link.download = "atleta_confirmado.png";

            link.href = canvas.toDataURL("image/png");

            link.click();
        };

        imgUsuario.src = previewUrl;
    };

    imgTemplate.src = "image/template.png";
});