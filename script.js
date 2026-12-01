const repositoryList = document.querySelector("#repository-list");

function formatDate(dateString) {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric"
  }).format(new Date(dateString));
}

async function renderRepositories() {
  try {
    const response = await fetch("events.json");

    if (!response.ok) {
      throw new Error(`Could not load repositories (${response.status})`);
    }

    const repositories = await response.json();

    repositoryList.replaceChildren();

    for (const repository of repositories) {
      const item = document.createElement("li");
      item.className = "repo-card";

      const heading = document.createElement("h2");
      const link = document.createElement("a");
      link.href = repository.url;
      link.textContent = repository.repository;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      heading.append(link);

      const description = document.createElement("p");
      description.textContent = repository.description;

      const starredAt = document.createElement("p");
      starredAt.className = "starred-at";
      starredAt.textContent = `Starred ${formatDate(repository.starred_at)}`;

      item.append(heading, description, starredAt);
      repositoryList.append(item);
    }
  } catch (error) {
    repositoryList.innerHTML = `<li class="status">Unable to load starred repositories.</li>`;
    console.error(error);
  }
}

renderRepositories();
