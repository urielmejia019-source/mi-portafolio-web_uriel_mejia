document.addEventListener('DOMContentLoaded', () => {
  const portfolioList = document.getElementById('portfolio-list');

  async function displayProjects() {
    // 1. Clear the list to prevent duplicates
    portfolioList.innerHTML = '';

    try {
      const response = await fetch('projects.json');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const projects = await response.json();

      // 2. A recursive function to build the HTML structure as DOM elements
      function createProjectList(items, container) {
        items.forEach(item => {
          if (item.type === 'folder') {
            const listItem = document.createElement('li');
            
            // Create the folder div
            const folderDiv = document.createElement('div');
            folderDiv.classList.add('folder-item');
            folderDiv.innerHTML = `<i class='fas fa-folder'></i><span>${item.name}</span>`;
            
            // Create the sublist for the folder's contents
            const sublist = document.createElement('ul');
            sublist.classList.add('folder-contents');

            // Recursively populate the sublist
            if (item.files && item.files.length > 0) {
              createProjectList(item.files, sublist);
            }

            // Append the folder div and the sublist to the list item
            listItem.appendChild(folderDiv);
            listItem.appendChild(sublist);
            container.appendChild(listItem);

          } else {
            // Create file items as before
            const fileItem = document.createElement('li');
            fileItem.classList.add('file-item');
            fileItem.innerHTML = `<a href='${item.path}' target='_blank'><i class='fas fa-file file-icon'></i><span>${item.name}</span></a>`;
            container.appendChild(fileItem);
          }
        });
      }

      // 3. Build the entire list structure first
      createProjectList(projects, portfolioList);

      // 4. After the entire list is in the DOM, add event listeners
      // This mimics the original, working script's logic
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