// ============ IMPORTS DO FIREBASE ============
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
  getFirestore, collection, addDoc, getDocs, doc, deleteDoc, getDoc,
  query, orderBy, setDoc
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

// ============ CONFIGURAÇÃO DO FIREBASE ============
const firebaseConfig = {
  apiKey: "AIzaSyCQQWT2XdMS5QtG2bbEM7-bIf_YeoNYs-k",
  authDomain: "apr-digital-519e1.firebaseapp.com",
  projectId: "apr-digital-519e1",
  storageBucket: "apr-digital-519e1.firebasestorage.app",
  messagingSenderId: "88640537861",
  appId: "1:88640537861:web:a2b2c3fc9d829822ede36c",
  measurementId: "G-ZX13Z3VY8Y"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ============ CONSTANTES DE SENHA ============
const SEARCH_PASSWORD = "Din@2026";
const EDIT_PASSWORD   = "Din@edit";

// ============ VARIÁVEIS GLOBAIS ============
let canvas, ctx;
let isDrawing = false;
let currentColor = '#000000';
let lineWidth = 2;
let editingId = null;
let originalMeta = {};
let originalData = null;
let cancelEditBtn = null;
let isSearchAuthenticated = false;
let searchResults = [];

// ============ INICIALIZAÇÃO GERAL ============
document.addEventListener('DOMContentLoaded', function () {
  initializeForm();
  setupEventListeners();
  setupCanvas();
  setupSignatureCanvas();
  setupModal();
  setupPWA();
  console.log('🚀 APR Digital carregado com sucesso!');
});

// ============ CONFIGURAÇÃO DO PWA ============
let deferredPrompt;

function setupPWA() {
  const installButton = document.getElementById('pwa-install');
  
  // Esconde o botão de instalação inicialmente
  if (installButton) {
    installButton.style.display = 'none';
  }
  
  // Captura o evento beforeinstallprompt
  window.addEventListener('beforeinstallprompt', (e) => {
    // Previne o comportamento padrão do navegador
    e.preventDefault();
    // Armazena o evento para uso posterior
    deferredPrompt = e;
    // Mostra o botão de instalação
    if (installButton) {
      installButton.style.display = 'block';
    }
  });
  
  // Adiciona evento de clique ao botão de instalação
  if (installButton) {
    installButton.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      
      // Mostra o prompt de instalação
      deferredPrompt.prompt();
      
      // Aguarda a resposta do usuário
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`Usuário ${outcome === 'accepted' ? 'aceitou' : 'recusou'} a instalação`);
      
      // Limpa a referência ao prompt
      deferredPrompt = null;
      
      // Esconde o botão após a interação
      installButton.style.display = 'none';
    });
  }
  
  // Registra o service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./service-worker.js')
      .then(registration => {
        console.log('Service Worker registrado com sucesso:', registration);
      })
      .catch(error => {
        console.error('Erro ao registrar Service Worker:', error);
      });
  }
}

// ============ INICIALIZAÇÃO DO FORMULÁRIO ============
function initializeForm() {
  const now = new Date();
  const dateInput = document.getElementById('data');
  const timeInput = document.getElementById('hora');
  if (dateInput) dateInput.value = now.toISOString().split('T')[0];
  if (timeInput) timeInput.value = now.toTimeString().split(' ')[0].substring(0, 5);
  setupRiskCheckboxes();
}

// ============ CONFIGURAÇÃO DOS EVENT LISTENERS ============
function setupEventListeners() {
  const saveButton = document.getElementById('save-form');
  const generatePdfButton = document.getElementById('generate-pdf');
  const clearButton = document.getElementById('clear-form');
  const loadFormsButton = document.getElementById('load-forms');
  const photoInput = document.getElementById('photo-input'); // <-- O input da foto

  if (saveButton) saveButton.addEventListener('click', saveFormData);
  if (generatePdfButton) generatePdfButton.addEventListener('click', generatePDF);
  if (clearButton) clearButton.addEventListener('click', clearForm);
  if (loadFormsButton) loadFormsButton.addEventListener('click', showSavedForms);
  if (photoInput) photoInput.addEventListener('change', handlePhotoUpload); // <-- Ativa a pré-visualização
}


// ============ FUNÇÃO DE PRÉ-VISUALIZAÇÃO DA FOTO ============
function handlePhotoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const preview = document.getElementById('photo-preview');
  const uploadArea = document.querySelector('.upload-area');
  const reader = new FileReader();

  reader.onload = function(e) {
    // Comprime a imagem antes de armazená-la
    const img = new Image();
    img.onload = function() {
      // Cria um canvas para redimensionar a imagem
      const canvas = document.createElement('canvas');
      
      // Define o tamanho máximo (800px de largura ou altura, mantendo proporção)
      let width = img.width;
      let height = img.height;
      const MAX_SIZE = 800;
      
      if (width > height && width > MAX_SIZE) {
        height = Math.round(height * (MAX_SIZE / width));
        width = MAX_SIZE;
      } else if (height > MAX_SIZE) {
        width = Math.round(width * (MAX_SIZE / height));
        height = MAX_SIZE;
      }
      
      canvas.width = width;
      canvas.height = height;
      
      // Desenha a imagem redimensionada no canvas
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      
      // Converte para JPEG com qualidade reduzida (0.7 = 70%)
      const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
      
      // Atualiza a pré-visualização e armazena a versão comprimida
      preview.src = compressedDataUrl;
      preview.style.display = 'block';
      preview.dataset.photoData = compressedDataUrl;
      
      // Esconde a área de upload quando a imagem é carregada
      if (uploadArea) {
        uploadArea.style.display = 'none';
      }
    };
    
    img.src = e.target.result;
  };

  reader.readAsDataURL(file);
}

// ============ COLETA DE DADOS DO FORMULÁRIO (VERSÃO FINAL) ============
function collectFormData() {
  const formData = {
    timestamp: new Date().toISOString()
  };

  // Coleta todos os campos normais
  const controls = document.querySelectorAll(
    'input:not([type=button]):not([type=submit]):not([type=reset]), select, textarea'
  );

  controls.forEach(el => {
    const name = el.name?.trim();
    // Ignora campos sem nome, com caracteres inválidos ou o próprio input da foto
    if (!name || /[~*\[\]\/]/.test(name) || el.type === 'file') {
      return;
    }
    if (el.type === 'checkbox') {
      if (!Object.prototype.hasOwnProperty.call(formData, name)) formData[name] = [];
      if (el.checked) formData[name].push(el.value ?? true);
    } else if (el.type === 'radio') {
      if (el.checked) formData[name] = el.value;
    } else {
      formData[name] = typeof el.value === 'string' ? el.value.trim() : el.value;
    }
  });

  // Foto (se existir)
  const photoPreview = document.getElementById('photo-preview');
  if (photoPreview && photoPreview.dataset.photoData) {
    formData.photoData = photoPreview.dataset.photoData;
  }
  // Coleta os CANVAS
  if (canvas) formData.canvasData = canvas.toDataURL();
  const sigCanvas = document.getElementById('assinaturas-canvas');
  if (sigCanvas) formData.assinaturasData = sigCanvas.toDataURL();

  return formData;
}

// ============ PREENCHER FORMULÁRIO (VERSÃO FINAL) ============
function populateForm(data) {
    // 1. Limpa o estado anterior do formulário sem pedir confirmação
    clearForm(false); 

    // 2. Preenche os campos de texto, seletores, etc.
    Object.keys(data).forEach(key => {
        const elements = document.querySelectorAll(`[name="${key}"]`);
        if (elements.length === 0) return;

        elements.forEach(element => {
            if (element.type === 'radio') {
                if (element.value === data[key]) element.checked = true;
            } else if (element.type === 'checkbox') {
                if (Array.isArray(data[key]) && data[key].includes(element.value)) {
                    element.checked = true;
                }
            } else if (element.type !== 'file') {
                element.value = data[key] || '';
            }
        });
    });

    // 3. Exibe a FOTO salva
    const photoPreview = document.getElementById('photo-preview');
    const uploadArea = document.querySelector('.upload-area');
    if (data.photoData && photoPreview) {
        photoPreview.src = data.photoData;
        photoPreview.style.display = 'block';
        
        // Esconde a área de upload quando há uma foto salva
        if (uploadArea) {
            uploadArea.style.display = 'none';
        }
    }

    // 4. Exibe o CANVAS de desenho salvo
    if (data.canvasData && canvas) {
        const img = new Image();
        img.onload = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
        };
        img.src = data.canvasData;
    }
    
    // 5. Exibe o CANVAS de assinaturas salvo
    const sigCanvas = document.getElementById('assinaturas-canvas');
    if (data.assinaturasData && sigCanvas) {
        const sigCtx = sigCanvas.getContext('2d');
        const sigImg = new Image();
        sigImg.onload = () => {
            sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
            sigCtx.drawImage(sigImg, 0, 0);
        };
        sigImg.src = data.assinaturasData;
    }
}

// ============ LIMPAR FORMULÁRIO (VERSÃO FINAL) ============
function clearForm(confirmAction = true) {
    if (confirmAction && !confirm('Tem certeza que deseja limpar todo o formulário?')) {
        return;
    }
    document.querySelectorAll('input:not([type=button]):not([type=submit]):not([type=reset]), select, textarea')
        .forEach(input => {
            if (input.type === 'checkbox' || input.type === 'radio') {
                input.checked = false;
            } else {
                input.value = '';
            }
        });
    
    // Limpa a foto
    const photoPreview = document.getElementById('photo-preview');
    const uploadArea = document.querySelector('.upload-area');
    if(photoPreview) {
        photoPreview.src = '';
        photoPreview.style.display = 'none';
        
        // Mostra a área de upload novamente
        if (uploadArea) {
            uploadArea.style.display = 'block';
        }
    }

    // Limpa os canvas
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    const sigCanvas = document.getElementById('assinaturas-canvas');
    if(sigCanvas) {
        const sigCtx = sigCanvas.getContext('2d');
        sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
    }
    
    initializeForm();
    if (editingId) cancelEditMode();

    if (confirmAction) {
        showSuccess('🧹 Formulário limpo com sucesso!');
    }
}

// =======================================================================
// O RESTANTE DO SEU CÓDIGO (NÃO PRECISA DE ALTERAÇÕES)
// As funções abaixo já estavam funcionando corretamente.
// =======================================================================

async function saveFormData() {
  try {
    showLoading(editingId ? 'Salvando alterações...' : 'Salvando formulário...');
    const formData = collectFormData();
    const titulo = `APR - ${formData.local || 'Local não informado'} - ${formData.data || 'Data não informada'}`;
    if (editingId) {
      const changes = diffObjects(originalData || {}, formData, ['timestamp', 'atualizadoEm', 'id', 'titulo']);
      let editedBy = prompt('Seu nome (para registrar no log):');
      if (editedBy === null || editedBy.trim() === '') editedBy = 'Desconhecido';
      const payload = { ...formData, titulo, id: editingId, atualizadoEm: new Date() };
      if (originalMeta?.criadoEm) payload.criadoEm = originalMeta.criadoEm;
      await setDoc(doc(db, 'apr_forms', editingId), payload, { merge: true });
      await addDoc(collection(db, 'apr_forms', editingId, 'logs'), { at: new Date(), by: editedBy, changes });
      hideLoading();
      showSuccess('✅ Alterações salvas e registradas no log!');
      cancelEditMode();
    } else {
      const payload = { ...formData, id: generateFormId(), titulo, criadoEm: new Date() };
      const docRef = await addDoc(collection(db, "apr_forms"), payload);
      hideLoading();
      showSuccess(`✅ Formulário salvo com sucesso!\nID: ${docRef.id}`);
      // Limpar o formulário automaticamente após salvar
      clearForm(false);
    }
  } catch (error) {
    hideLoading();
    console.error("Erro ao salvar:", error);
    showError("❌ Erro ao salvar: " + error.message);
  }
}

async function generatePDF() {
  try {
    showLoading('Gerando PDF...');
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 10;
    const formElement = document.querySelector('.container');
    const canvasCap = await html2canvas(formElement, {
      scale: 2, useCORS: true, allowTaint: true, backgroundColor: '#ffffff',
      width: formElement.scrollWidth, height: formElement.scrollHeight
    });
    const imgData = canvasCap.toDataURL('image/png');
    const imgWidth = pageWidth - (margin * 2);
    const imgHeight = (canvasCap.height * imgWidth) / canvasCap.width;
    let heightLeft = imgHeight;
    let position = margin;
    pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
    heightLeft -= (pageHeight - margin * 2);
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight + margin;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
      heightLeft -= (pageHeight - margin * 2);
    }
    const fd = collectFormData();
    const fileName = `APR_${fd.local || 'Local'}_${fd.data || new Date().toISOString().split('T')[0]}.pdf`;
    pdf.save(fileName);
    hideLoading();
    showSuccess('✅ PDF gerado e baixado com sucesso!');
  } catch (error) {
    hideLoading();
    console.error('Erro ao gerar PDF:', error);
    showError('❌ Erro ao gerar PDF: ' + error.message);
  }
}

async function showSavedForms() {
  try {
    showLoading('Carregando formulários...');
    const qy = query(collection(db, "apr_forms"), orderBy("criadoEm", "desc"));
    const querySnapshot = await getDocs(qy);
    const formsList = document.getElementById('forms-list');
    formsList.innerHTML = '';
    if (querySnapshot.empty) {
      formsList.innerHTML = '<p>Nenhum formulário salvo encontrado.</p>';
    } else {
      querySnapshot.forEach((d) => {
        const data = d.data();
        const formItem = createFormListItem(d.id, data);
        formsList.appendChild(formItem);
      });
    }
    document.getElementById('modal-forms').style.display = 'block';
    hideLoading();
  } catch (error) {
    hideLoading();
    console.error('Erro ao carregar formulários:', error);
    showError('❌ Erro ao carregar formulários: ' + error.message);
  }
}

function createFormListItem(docId, data) {
  const div = document.createElement('div');
  div.className = 'form-item';
  const title = data.titulo || `APR - ${data.local || 'Local não informado'}`;
  const date = data.criadoEm ? new Date(data.criadoEm.seconds * 1000).toLocaleString('pt-BR') : 'Data não disponível';
  div.innerHTML = `
    <div class="form-item-header"><h4>${title}</h4><span class="form-date">${date}</span></div>
    <div class="form-item-actions">
      <button onclick="loadForm('${docId}')" class="btn btn-sm btn-primary">Carregar</button>
      <button onclick="downloadFormPDF('${docId}')" class="btn btn-sm btn-success">PDF</button>
      <button onclick="viewAPRLog('${docId}')" class="btn btn-sm btn-info">Ver Log</button>
      <button onclick="deleteForm('${docId}')" class="btn btn-sm btn-danger">Excluir</button>
    </div>`;
  return div;
}

window.loadForm = async function (docId) {
  try {
    showLoading('Carregando formulário...');
    const docRef = doc(db, "apr_forms", docId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      originalMeta = {};
      if (data.criadoEm) originalMeta.criadoEm = data.criadoEm;
      populateForm(data);
      document.getElementById('modal-forms').style.display = 'none';
      showSuccess('✅ Formulário carregado com sucesso!');
      if (typeof showTab === 'function') { try { showTab('formulario'); } catch {} }
    } else {
      showError('❌ Formulário não encontrado!');
    }
    hideLoading();
  } catch (error) {
    hideLoading();
    console.error('Erro ao carregar formulário:', error);
    showError('❌ Erro ao carregar formulário: ' + error.message);
  }
}

window.editAPR = async function (aprId) {
  const pwd = prompt('Digite a senha de edição:');
  if (pwd === null) return;
  if (pwd !== EDIT_PASSWORD) {
    showError('❌ Senha de edição incorreta.');
    return;
  }
  try {
    showLoading('Abrindo para edição...');
    const ref = doc(db, 'apr_forms', aprId);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      hideLoading();
      return showError('❌ Formulário não encontrado.');
    }
    const data = snap.data();
    originalData = JSON.parse(JSON.stringify(data));
    originalMeta = {};
    if (data.criadoEm) originalMeta.criadoEm = data.criadoEm;
    populateForm(data);
    enterEditMode(aprId);
    if (typeof showTab === 'function') { try { showTab('formulario'); } catch {} }
    hideLoading();
    showSuccess('✏️ Edição habilitada. Faça as alterações e clique em "Salvar alterações".');
  } catch (e) {
    hideLoading();
    console.error(e);
    showError('❌ Erro ao preparar edição: ' + e.message);
  }
};

function enterEditMode(docId) {
  editingId = docId;
  const saveBtn = document.getElementById('save-form');
  if (saveBtn) {
    saveBtn.textContent = '💾 Salvar alterações';
    saveBtn.classList.add('btn-warning');
  }
  if (!cancelEditBtn && saveBtn && saveBtn.parentElement) {
    cancelEditBtn = document.createElement('button');
    cancelEditBtn.type = 'button';
    cancelEditBtn.className = 'btn btn-secondary';
    cancelEditBtn.style.marginLeft = '8px';
    cancelEditBtn.textContent = '↩️ Cancelar edição';
    cancelEditBtn.onclick = cancelEditMode;
    saveBtn.parentElement.appendChild(cancelEditBtn);
  }
}

function cancelEditMode() {
  editingId = null;
  originalMeta = {};
  originalData = null;
  if (cancelEditBtn) { cancelEditBtn.remove(); cancelEditBtn = null; }
  const saveBtn = document.getElementById('save-form');
  if (saveBtn) {
    saveBtn.textContent = '💾 Salvar';
    saveBtn.classList.remove('btn-warning');
  }
  showSuccess('Edição cancelada.');
}

window.downloadFormPDF = async function (docId) {
  try {
    showLoading('Carregando formulário para PDF...');
    const docRef = doc(db, "apr_forms", docId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      const currentData = collectFormData();
      populateForm(data);
      setTimeout(async () => {
        await generatePDF();
        populateForm(currentData);
        const modal = document.getElementById('modal-forms');
        if (modal) modal.style.display = 'none';
      }, 500);
    } else {
      hideLoading();
      showError('❌ Formulário não encontrado!');
    }
  } catch (error) {
    hideLoading();
    console.error('Erro ao baixar PDF:', error);
    showError('❌ Erro ao baixar PDF: ' + error.message);
  }
}

window.viewAPRLog = async function (docId) {
  try {
    showLoading('Carregando histórico de alterações...');
    const logsRef = collection(db, 'apr_forms', docId, 'logs');
    const logsQuery = query(logsRef, orderBy('at', 'desc'));
    const logsSnap = await getDocs(logsQuery);
    
    // Criar modal para exibir logs
    let logModal = document.getElementById('modal-logs');
    if (!logModal) {
      logModal = document.createElement('div');
      logModal.id = 'modal-logs';
      logModal.className = 'modal';
      logModal.innerHTML = `
        <div class="modal-content">
          <span class="close" onclick="document.getElementById('modal-logs').style.display='none'">&times;</span>
          <h2>Histórico de Alterações</h2>
          <div id="logs-list"></div>
        </div>
      `;
      document.body.appendChild(logModal);
    }
    
    const logsList = document.getElementById('logs-list');
    logsList.innerHTML = '';
    
    if (logsSnap.empty) {
      logsList.innerHTML = '<p>Nenhuma alteração registrada para este formulário.</p>';
    } else {
      logsSnap.forEach((logDoc) => {
        const logData = logDoc.data();
        const logDate = logData.at ? new Date(logData.at.seconds * 1000).toLocaleString('pt-BR') : 'Data não disponível';
        const logBy = logData.by || 'Usuário desconhecido';
        
        const logItem = document.createElement('div');
        logItem.className = 'log-item';
        
        let changesHtml = '<ul class="changes-list">';
        if (logData.changes && Object.keys(logData.changes).length > 0) {
          Object.keys(logData.changes).forEach(field => {
            const oldValue = logData.changes[field].from !== undefined ? formatValue(logData.changes[field].from) : '(vazio)';
            const newValue = logData.changes[field].to !== undefined ? formatValue(logData.changes[field].to) : '(vazio)';
            changesHtml += `<li><strong>${field}:</strong> ${oldValue} → ${newValue}</li>`;
          });
        } else {
          changesHtml += '<li>Nenhuma alteração detalhada disponível</li>';
        }
        changesHtml += '</ul>';
        
        logItem.innerHTML = `
          <div class="log-header">
            <span class="log-date">${logDate}</span>
            <span class="log-user">Editado por: ${logBy}</span>
          </div>
          <div class="log-changes">
            <h4>Alterações:</h4>
            ${changesHtml}
          </div>
        `;
        
        logsList.appendChild(logItem);
      });
    }
    
    logModal.style.display = 'block';
    hideLoading();
  } catch (error) {
    hideLoading();
    console.error('Erro ao carregar histórico:', error);
    showError('❌ Erro ao carregar histórico: ' + error.message);
  }
}

// Função auxiliar para formatar valores nos logs
function formatValue(value) {
  if (value === null || value === undefined) return '(vazio)';
  if (typeof value === 'string' && value.startsWith('data:image')) return '[Imagem]';
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value).substring(0, 50) + (JSON.stringify(value).length > 50 ? '...' : '');
    } catch (e) {
      return '[Objeto complexo]';
    }
  }
  return String(value);
}

function setupRiskCheckboxes() {
  const riskSections = document.querySelectorAll('.risk-section');
  riskSections.forEach(section => {
    const riskItems = section.querySelectorAll('.risk-item');
    riskItems.forEach(item => {
      const simCheckbox = item.querySelector('input[type="checkbox"][name*="_sim"]');
      const naoCheckbox = item.querySelector('input[type="checkbox"][name*="_nao"]');
      const medidasInput = item.querySelector('.medidas-input');
      if (simCheckbox && naoCheckbox) {
        simCheckbox.addEventListener('change', function () {
          if (this.checked) {
            naoCheckbox.checked = false;
            if (medidasInput) {
              medidasInput.style.backgroundColor = '#fff3cd';
              medidasInput.focus();
            }
          }
        });
        naoCheckbox.addEventListener('change', function () {
          if (this.checked) {
            simCheckbox.checked = false;
            if (medidasInput) {
              medidasInput.style.backgroundColor = '#d4edda';
              medidasInput.value = 'N/A';
            }
          }
        });
      }
    });
  });
}

function setupCanvas() {
  canvas = document.getElementById('unifilar-canvas');
  if (!canvas) return;
  ctx = canvas.getContext('2d');
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  
  // Tornar o canvas responsivo
  function resizeCanvas() {
    const container = canvas.parentElement;
    const containerWidth = container.clientWidth - 20; // Subtrair o padding
    const aspectRatio = canvas.height / canvas.width;
    
    // Manter a proporção original do canvas
    const newWidth = Math.min(650, containerWidth);
    const newHeight = newWidth * aspectRatio;
    
    // Atualizar o estilo do canvas para ser responsivo
    canvas.style.width = newWidth + 'px';
    canvas.style.height = newHeight + 'px';
  }
  
  // Redimensionar o canvas quando a janela for redimensionada
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas(); // Chamar imediatamente para configurar o tamanho inicial
  
  canvas.addEventListener('mousedown', startDrawing);
  canvas.addEventListener('mousemove', draw);
  canvas.addEventListener('mouseup', stopDrawing);
  canvas.addEventListener('mouseout', stopDrawing);
  canvas.addEventListener('touchstart', handleTouch, { passive: false });
  canvas.addEventListener('touchmove', handleTouch, { passive: false });
  canvas.addEventListener('touchend', stopDrawing);
}

function startDrawing(e) {
  isDrawing = true;
  const rect = canvas.getBoundingClientRect();
  ctx.beginPath();
  ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
}

function draw(e) {
  if (!isDrawing) return;
  const rect = canvas.getBoundingClientRect();
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = currentColor;
  ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
  ctx.stroke();
}

function stopDrawing() {
  isDrawing = false;
  ctx.beginPath();
}

function handleTouch(e) {
  e.preventDefault();
  const touch = e.touches[0];
  const rect = canvas.getBoundingClientRect();
  
  // Calcular a posição exata do toque em relação ao canvas
  const x = (touch.clientX - rect.left) * (canvas.width / rect.width);
  const y = (touch.clientY - rect.top) * (canvas.height / rect.height);
  
  if (e.type === 'touchstart') {
    isDrawing = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
  } else if (e.type === 'touchmove' && isDrawing) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = currentColor;
    ctx.lineTo(x, y);
    ctx.stroke();
  }
}

function setupSignatureCanvas() {
  const sigCanvas = document.getElementById('assinaturas-canvas');
  if (!sigCanvas) return;
  const ctxSig = sigCanvas.getContext('2d');
  ctxSig.lineCap = 'round';
  ctxSig.lineJoin = 'round';
  let drawing = false;
  function getPos(e) {
    const rect = sigCanvas.getBoundingClientRect();
    // Verificar se é um evento de toque ou mouse
    let clientX, clientY;
    
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    // Calcular a posição exata considerando a escala do canvas
    return {
      x: (clientX - rect.left) * (sigCanvas.width / rect.width),
      y: (clientY - rect.top) * (sigCanvas.height / rect.height)
    };
  }
  sigCanvas.addEventListener('mousedown', (e) => {
    drawing = true; const { x, y } = getPos(e); ctxSig.beginPath(); ctxSig.moveTo(x, y);
  });
  sigCanvas.addEventListener('mousemove', (e) => {
    if (!drawing) return; const { x, y } = getPos(e); ctxSig.lineTo(x, y); ctxSig.stroke();
  });
  window.addEventListener('mouseup', () => { drawing = false; ctxSig.beginPath(); });
  sigCanvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    drawing = true;
    const { x, y } = getPos(e);
    ctxSig.beginPath();
    ctxSig.moveTo(x, y);
  }, { passive: false });
  sigCanvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (!drawing) return;
    const { x, y } = getPos(e);
    ctxSig.lineWidth = 2;
    ctxSig.strokeStyle = '#000000';
    ctxSig.lineTo(x, y);
    ctxSig.stroke();
  }, { passive: false });
  sigCanvas.addEventListener('touchend', () => { drawing = false; ctxSig.beginPath(); });
  window.clearCanvas = function (id) {
    const c = document.getElementById(id); if (c) { const ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height); }
  };
}

function setupModal() {
  const modal = document.getElementById('modal-forms');
  if (!modal) return;
  const closeBtn = modal.querySelector('.close');
  if (closeBtn) closeBtn.addEventListener('click', () => { modal.style.display = 'none'; });
  window.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });
}

function generateFormId() {
  return 'APR_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function showLoading(message) {
  let loadingOverlay = document.getElementById('loading-overlay');
  if (!loadingOverlay) {
    loadingOverlay = document.createElement('div');
    loadingOverlay.id = 'loading-overlay';
    loadingOverlay.innerHTML = `<div class="loading-content"><div class="spinner"></div><p id="loading-message">${message}</p></div>`;
    document.body.appendChild(loadingOverlay);
  } else {
    document.getElementById('loading-message').textContent = message;
  }
  loadingOverlay.style.display = 'flex';
}

function hideLoading() {
  const loadingOverlay = document.getElementById('loading-overlay');
  if (loadingOverlay) loadingOverlay.style.display = 'none';
}

function showSuccess(message) { alert(message); }
function showError(message) { alert(message); }

window.showTab = function (tabName) {
  document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
  document.querySelectorAll('.tab-button').forEach(button => button.classList.remove('active'));
  const target = document.getElementById(`tab-${tabName}`);
  if (target) target.classList.add('active');
  const btn = document.querySelector(`[onclick="showTab('${tabName}')"]`);
  if (btn) btn.classList.add('active');
  if (tabName === 'pesquisa' && !isSearchAuthenticated) showLoginSection();
}

window.authenticateSearch = function () {
  const password = document.getElementById('search-password').value;
  const errorDiv = document.getElementById('login-error');
  if (password === SEARCH_PASSWORD) {
    isSearchAuthenticated = true; showSearchSection();
    if (errorDiv) errorDiv.style.display = 'none';
    document.getElementById('search-password').value = '';
  } else {
    if (errorDiv) {
      errorDiv.textContent = '❌ Senha incorreta. Tente novamente.';
      errorDiv.style.display = 'block';
    }
    document.getElementById('search-password').value = '';
    document.getElementById('search-password').focus();
  }
}

window.logoutSearch = function () {
  isSearchAuthenticated = false; showLoginSection(); clearSearchFilters(); clearSearchResults();
}

function showLoginSection() {
  const login = document.getElementById('login-section');
  const search = document.getElementById('search-section');
  if (login) login.style.display = 'flex';
  if (search) search.style.display = 'none';
  setTimeout(() => { const pwd = document.getElementById('search-password'); if (pwd) pwd.focus(); }, 100);
}

function showSearchSection() {
  const login = document.getElementById('login-section');
  const search = document.getElementById('search-section');
  if (login) login.style.display = 'none';
  if (search) search.style.display = 'block';
  loadAllAPRs();
}

window.searchAPRs = async function () {
  if (!isSearchAuthenticated) return showError('Você precisa estar autenticado para pesquisar.');
  try {
    showLoading('Pesquisando APRs...');
    const filters = {
      supervisor: document.getElementById('filter-supervisor').value.toLowerCase().trim(),
      encarregado: document.getElementById('filter-encarregado').value.toLowerCase().trim(),
      dataInicio: document.getElementById('filter-data-inicio').value,
      dataFim: document.getElementById('filter-data-fim').value,
      local: document.getElementById('filter-local').value.toLowerCase().trim(),
      atividade: document.getElementById('filter-atividade').value.toLowerCase().trim()
    };
    const qy = query(collection(db, "apr_forms"), orderBy("criadoEm", "desc"));
    const snap = await getDocs(qy);
    let results = [];
    snap.forEach((d) => {
      const data = d.data(); data.id = d.id; let matches = true;
      if (filters.supervisor && !data.supervisor?.toLowerCase().includes(filters.supervisor)) matches = false;
      if (filters.encarregado && !data.encarregado?.toLowerCase().includes(filters.encarregado)) matches = false;
      if (filters.local && !data.local?.toLowerCase().includes(filters.local)) matches = false;
      if (filters.atividade && !data.atividade?.toLowerCase().includes(filters.atividade)) matches = false;
      if (filters.dataInicio && data.data && data.data < filters.dataInicio) matches = false;
      if (filters.dataFim && data.data && data.data > filters.dataFim) matches = false;
      if (matches) results.push(data);
    });
    searchResults = results;
    displaySearchResults(results);
    hideLoading();
  } catch (error) {
    hideLoading(); console.error('Erro ao pesquisar APRs:', error); showError('❌ Erro ao pesquisar APRs: ' + error.message);
  }
}

window.clearSearchFilters = function () {
  ['filter-supervisor','filter-encarregado','filter-data-inicio','filter-data-fim','filter-local','filter-atividade']
    .forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
}

async function loadAllAPRs() {
  try {
    showLoading('Carregando APRs...');
    const qy = query(collection(db, "apr_forms"), orderBy("criadoEm", "desc"));
    const snap = await getDocs(qy);
    let results = [];
    snap.forEach(d => { const data = d.data(); data.id = d.id; results.push(data); });
    searchResults = results;
    displaySearchResults(results);
    hideLoading();
  } catch (error) {
    hideLoading(); console.error('Erro ao carregar APRs:', error); showError('❌ Erro ao carregar APRs: ' + error.message);
  }
}

function displaySearchResults(results) {
  const resultsList = document.getElementById('results-list');
  const resultsCount = document.getElementById('results-count');
  if (resultsCount) {
    resultsCount.textContent = `${results.length} resultado${results.length !== 1 ? 's' : ''} encontrado${results.length !== 1 ? 's' : ''}`;
  }
  if (!resultsList) return;
  if (results.length === 0) {
    resultsList.innerHTML = `<div class="empty-results"><div style="font-size: 48px; margin-bottom: 15px; opacity: 0.5;">🔍</div><h3>Nenhum resultado encontrado</h3><p>Tente ajustar os filtros de pesquisa.</p></div>`;
    return;
  }
  resultsList.innerHTML = '';
  results.forEach(apr => {
    const div = document.createElement('div');
    div.className = 'result-item';
    const title = `APR - ${apr.local || 'Local não informado'}`;
    const date = apr.criadoEm ? new Date(apr.criadoEm.seconds * 1000).toLocaleString('pt-BR') : 'Data não disponível';
    div.innerHTML = `
      <div class="result-header"><h4 class="result-title">${title}</h4><span class="result-date">${date}</span></div>
      <div class="result-details">
        <div class="result-detail"><span class="result-detail-label">Data</span><span class="result-detail-value">${apr.data || 'Não informado'}</span></div>
        <div class="result-detail"><span class="result-detail-label">Supervisor</span><span class="result-detail-value">${apr.supervisor || 'Não informado'}</span></div>
        <div class="result-detail"><span class="result-detail-label">Encarregado</span><span class="result-detail-value">${apr.encarregado || 'Não informado'}</span></div>
        <div class="result-detail"><span class="result-detail-label">Local</span><span class="result-detail-value">${apr.local || 'Não informado'}</span></div>
        <div class="result-detail"><span class="result-detail-label">Atividade</span><span class="result-detail-value">${apr.atividade || 'Não informado'}</span></div>
      </div>
      <div class="result-actions">
        <button onclick="editAPR('${apr.id}')" class="btn btn-sm btn-primary">✏️ Editar</button>
        <button onclick="viewAPRLog('${apr.id}')" class="btn btn-sm btn-secondary">📝 Ver Log</button>
        <button onclick="deleteAPRFromSearch('${apr.id}')" class="btn btn-sm btn-danger">🗑️ Excluir</button>
      </div>`;
    resultsList.appendChild(div);
  });
}

function diffObjects(oldObj, newObj, ignoreKeys = []) {
    const ignored = new Set(ignoreKeys);
    const allKeys = new Set([...Object.keys(oldObj), ...Object.keys(newObj)]);
    const changes = {};
    for (const key of allKeys) {
        if (ignored.has(key)) continue;
        const oldVal = oldObj[key];
        const newVal = newObj[key];
        const oldStr = JSON.stringify(oldVal ?? null);
        const newStr = JSON.stringify(newVal ?? null);
        if (oldStr !== newStr) {
            changes[key] = { from: oldVal ?? null, to: newVal ?? null };
        }
    }
    return changes;
}

// Função para excluir formulário com proteção por senha
window.deleteForm = async function(docId) {
  const password = prompt('Digite a senha para excluir este formulário:');
  if (password !== 'Din@delete') {
    showError('❌ Senha incorreta. Operação cancelada.');
    return;
  }
  
  try {
    showLoading('Excluindo formulário...');
    
    // Excluir logs associados ao formulário
    const logsRef = collection(db, 'apr_forms', docId, 'logs');
    const logsSnap = await getDocs(logsRef);
    
    // Excluir cada log individualmente
    const logDeletions = [];
    logsSnap.forEach((logDoc) => {
      logDeletions.push(deleteDoc(doc(db, 'apr_forms', docId, 'logs', logDoc.id)));
    });
    
    // Aguardar a exclusão de todos os logs
    await Promise.all(logDeletions);
    
    // Excluir o documento principal
    const docRef = doc(db, 'apr_forms', docId);
    await deleteDoc(docRef);
    
    hideLoading();
    showSuccess('✅ Formulário excluído com sucesso!');
    // Atualizar a lista de formulários
    showSavedForms();
  } catch (error) {
    hideLoading();
    console.error('Erro ao excluir formulário:', error);
    showError('❌ Erro ao excluir formulário: ' + error.message);
  }
}

// Função para excluir formulário a partir da busca
window.deleteAPRFromSearch = async function(docId) {
  const password = prompt('Digite a senha para excluir este formulário:');
  if (password !== 'Din@delete') {
    showError('❌ Senha incorreta. Operação cancelada.');
    return;
  }
  
  try {
    showLoading('Excluindo formulário...');
    
    // Excluir logs associados ao formulário
    const logsRef = collection(db, 'apr_forms', docId, 'logs');
    const logsSnap = await getDocs(logsRef);
    
    // Excluir cada log individualmente
    const logDeletions = [];
    logsSnap.forEach((logDoc) => {
      logDeletions.push(deleteDoc(doc(db, 'apr_forms', docId, 'logs', logDoc.id)));
    });
    
    // Aguardar a exclusão de todos os logs
    await Promise.all(logDeletions);
    
    // Excluir o documento principal
    const docRef = doc(db, 'apr_forms', docId);
    await deleteDoc(docRef);
    
    hideLoading();
    showSuccess('✅ Formulário excluído com sucesso!');
    // Atualizar os resultados da busca
    searchAPRs();
  } catch (error) {
    hideLoading();
    console.error('Erro ao excluir formulário:', error);
    showError('❌ Erro ao excluir formulário: ' + error.message);
  }
}