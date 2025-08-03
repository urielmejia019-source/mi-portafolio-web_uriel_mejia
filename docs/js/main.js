
document.addEventListener('DOMContentLoaded', () => {
  const portfolioList = document.getElementById('portfolio-list');

  async function displayProjects() {
    portfolioList.innerHTML = '';

    try {
      const response = await fetch('projects.json');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const projects = await response.json();

      function createProjectList(items, container) {
        items.forEach(item => {
          if (item.type === 'folder') {
            const listItem = document.createElement('li');
            const folderDiv = document.createElement('div');
            folderDiv.classList.add('folder-item');
            folderDiv.innerHTML = `<i class='fas fa-folder'></i><span>${item.name}</span>`;

            const sublist = document.createElement('ul');
            sublist.classList.add('folder-contents');

            if (item.files && item.files.length > 0) {
              createProjectList(item.files, sublist);
            }

            listItem.appendChild(folderDiv);
            listItem.appendChild(sublist);
            container.appendChild(listItem);

          } else {
            const fileItem = document.createElement('li');
            fileItem.classList.add('file-item');

            const thumbnailUrl = item.thumbnailUrl;
            const iconHtml = thumbnailUrl 
              ? `<img src="${thumbnailUrl}" alt="Miniatura de ${item.name}" class="thumbnail">`
              : '<i class="fas fa-file file-icon"></i>';

            fileItem.innerHTML = `
              <a href="${item.path}" target="_blank">
                ${iconHtml}
                <span class="filename">${item.name}</span>
              </a>`;
            container.appendChild(fileItem);
          }
        });
      }

      createProjectList(projects, portfolioList);

      document.querySelectorAll('.folder-item').forEach(folder => {
        folder.addEventListener('click', () => {
          folder.classList.toggle('active');
          const contents = folder.nextElementSibling;
          if (contents) {
            contents.classList.toggle('show');
          }
        });
      });

    } catch (error) {
      console.error('Error fetching or processing projects:', error);
      portfolioList.innerHTML = '<li>Error al cargar los proyectos.</li>';
    }
  }

  displayProjects();
});
