import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.join(__dirname, '../src/data/portfolio.json');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const askQuestion = (query) => new Promise((resolve) => rl.question(query, resolve));

async function loadData() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('❌ Error leyendo portfolio.json:', error.message);
    process.exit(1);
  }
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

async function confirmAction(actionText) {
  const answer = await askQuestion(`¿Estás seguro de que deseas ${actionText}? (s/n): `);
  return answer.trim().toLowerCase() === 's';
}

async function showStructure(data) {
  console.log('\n--- ESTRUCTURA DEL PORTAFOLIO ---');
  data.sections.forEach((section, i) => {
    console.log(`\n[${i + 1}] Sección: ${section.title} (ID: ${section.id})`);
    if (section.description) {
      console.log(`    Descripción de sección: ${section.description}`);
    }
    if (section.items.length === 0) {
      console.log('    (Sin proyectos)');
    } else {
      section.items.forEach((item, j) => {
        console.log(`    ${j + 1}. ${item.title}`);
        console.log(`       Desc: ${item.description}`);
        if (item.images && item.images.length > 0) {
          console.log(`       Imágenes: ${item.images.length}`);
          item.images.forEach((img, k) => {
            console.log(`         ${k + 1}. ${img.url} (Leyenda: ${img.caption || 'Ninguna'})`);
          });
        } else {
          console.log(`       Imágenes: N/A`);
        }
        console.log(`       GitHub: ${item.github || 'N/A'}`);
        console.log(`       Link: ${item.link || 'N/A'}`);
      });
    }
  });
  console.log('---------------------------------\n');
}

async function addProject(data) {
  console.log('\n--- AÑADIR PROYECTO ---');
  data.sections.forEach((sec, i) => console.log(`${i + 1}. ${sec.title}`));
  const sectionIdxStr = await askQuestion('Elige el número de la sección donde añadir el proyecto: ');
  const sectionIdx = parseInt(sectionIdxStr) - 1;

  if (sectionIdx < 0 || sectionIdx >= data.sections.length) {
    console.log('❌ Selección inválida.');
    return;
  }

  const section = data.sections[sectionIdx];
  const title = await askQuestion('Título del proyecto: ');
  if (!title) { console.log('❌ El título es obligatorio.'); return; }
  
  const description = await askQuestion('Descripción del proyecto: ');
  
  let images = [];
  const wantsImages = await askQuestion('¿Deseas añadir imágenes a este proyecto? (s/n) [Por defecto: n]: ');
  
  if (wantsImages.trim().toLowerCase() === 's') {
    while (true) {
      const imgUrl = await askQuestion('Ruta de imagen o URL web (ej. /images/foto1.png o https://...) [Enter para terminar de añadir]: ');
      if (!imgUrl.trim()) break;
      const imgCaption = await askQuestion('Descripción de esta imagen [Opcional, enter para omitir]: ');
      images.push({ url: imgUrl.trim(), caption: imgCaption.trim() });
      console.log(`✅ Imagen añadida. (Total: ${images.length})`);
    }
  }

  const github = await askQuestion('Enlace de GitHub del proyecto [Opcional, enter para omitir]: ');
  const link = await askQuestion('Enlace externo o web (Drive, Live Demo, etc.) [Opcional, enter para omitir]: ');

  const confirmed = await confirmAction(`añadir "${title}" a la sección "${section.title}"`);
  if (confirmed) {
    const newItem = {
      id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      title,
      description,
      images: images,
      github: github.trim() || undefined,
      link: link.trim() || undefined
    };
    section.items.push(newItem);
    saveData(data);
    console.log('✅ Proyecto añadido exitosamente.');
  } else {
    console.log('⚠️ Operación cancelada.');
  }
}

async function deleteProject(data) {
  console.log('\n--- ELIMINAR PROYECTO ---');
  data.sections.forEach((sec, i) => console.log(`${i + 1}. ${sec.title}`));
  const sectionIdxStr = await askQuestion('Elige la sección: ');
  const sectionIdx = parseInt(sectionIdxStr) - 1;

  if (sectionIdx < 0 || sectionIdx >= data.sections.length) {
    console.log('❌ Selección inválida.');
    return;
  }

  const section = data.sections[sectionIdx];
  if (section.items.length === 0) {
    console.log('❌ No hay proyectos en esta sección.');
    return;
  }

  section.items.forEach((item, i) => console.log(`${i + 1}. ${item.title}`));
  const itemIdxStr = await askQuestion('Elige el proyecto a eliminar: ');
  const itemIdx = parseInt(itemIdxStr) - 1;

  if (itemIdx < 0 || itemIdx >= section.items.length) {
    console.log('❌ Selección inválida.');
    return;
  }

  const itemTitle = section.items[itemIdx].title;
  const confirmed = await confirmAction(`eliminar permanentemente "${itemTitle}"`);
  if (confirmed) {
    section.items.splice(itemIdx, 1);
    saveData(data);
    console.log('✅ Proyecto eliminado.');
  } else {
    console.log('⚠️ Operación cancelada.');
  }
}

async function renameSection(data) {
  console.log('\n--- RENOMBRAR SECCIÓN ---');
  data.sections.forEach((sec, i) => console.log(`${i + 1}. ${sec.title}`));
  const sectionIdxStr = await askQuestion('Elige la sección a renombrar: ');
  const sectionIdx = parseInt(sectionIdxStr) - 1;

  if (sectionIdx < 0 || sectionIdx >= data.sections.length) {
    console.log('❌ Selección inválida.');
    return;
  }

  const section = data.sections[sectionIdx];
  console.log(`Nombre actual: ${section.title}`);
  const newName = await askQuestion('Nuevo nombre de la sección: ');
  
  if (!newName) {
    console.log('❌ El nombre no puede estar vacío.');
    return;
  }

  const confirmed = await confirmAction(`renombrar "${section.title}" a "${newName}"`);
  if (confirmed) {
    section.title = newName;
    saveData(data);
    console.log('✅ Sección renombrada exitosamente.');
  } else {
    console.log('⚠️ Operación cancelada.');
  }
}

async function editSectionDescription(data) {
  console.log('\n--- EDITAR DESCRIPCIÓN DE SECCIÓN ---');
  data.sections.forEach((sec, i) => console.log(`${i + 1}. ${sec.title}`));
  const sectionIdxStr = await askQuestion('Elige la sección para editar su descripción: ');
  const sectionIdx = parseInt(sectionIdxStr) - 1;

  if (sectionIdx < 0 || sectionIdx >= data.sections.length) {
    console.log('❌ Selección inválida.');
    return;
  }

  const section = data.sections[sectionIdx];
  console.log(`Descripción actual: ${section.description || '(Ninguna)'}`);
  const newDesc = await askQuestion('Nueva descripción (deja vacío para eliminar la actual): ');

  const confirmed = await confirmAction(`actualizar la descripción de "${section.title}"`);
  if (confirmed) {
    section.description = newDesc.trim() || undefined;
    saveData(data);
    console.log('✅ Descripción actualizada exitosamente.');
  } else {
    console.log('⚠️ Operación cancelada.');
  }
}

async function addSection(data) {
  console.log('\n--- AÑADIR NUEVA SECCIÓN (MÓDULO) ---');
  const title = await askQuestion('Nombre de la nueva sección: ');
  
  if (!title.trim()) {
    console.log('❌ El nombre no puede estar vacío.');
    return;
  }

  const description = await askQuestion('Descripción de la sección [Opcional, enter para omitir]: ');

  const confirmed = await confirmAction(`añadir la nueva sección "${title}"`);
  if (confirmed) {
    const newSection = {
      id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      title: title.trim(),
      description: description.trim() || undefined,
      items: []
    };
    data.sections.push(newSection);
    saveData(data);
    console.log('✅ Sección añadida exitosamente.');
  } else {
    console.log('⚠️ Operación cancelada.');
  }
}

async function mainMenu() {
  const data = await loadData();
  
  while (true) {
    console.log('\n==================================');
    console.log('   GESTOR DE PORTAFOLIO ASTRO');
    console.log('==================================');
    console.log('1. Ver estructura actual');
    console.log('2. Añadir un proyecto');
    console.log('3. Eliminar un proyecto');
    console.log('4. Añadir una nueva sección (módulo)');
    console.log('5. Renombrar una sección');
    console.log('6. Editar descripción de una sección');
    console.log('7. Salir');
    console.log('==================================');
    
    const choice = await askQuestion('Elige una opción (1-7): ');

    switch (choice.trim()) {
      case '1':
        await showStructure(data);
        break;
      case '2':
        await addProject(data);
        break;
      case '3':
        await deleteProject(data);
        break;
      case '4':
        await addSection(data);
        break;
      case '5':
        await renameSection(data);
        break;
      case '6':
        await editSectionDescription(data);
        break;
      case '7':
        console.log('👋 ¡Hasta luego!');
        rl.close();
        return;
      default:
        console.log('❌ Opción no válida.');
    }
  }
}

// Iniciar
mainMenu();
