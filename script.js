const repositoryList = document.querySelector("#repository-list");

if (!repositoryList) {
  throw new Error("Repository list container was not found.");
}

function formatDate(dateString) {
  const date = new Date(dateString);

  if (!dateString || Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric"
  }).format(date);
}

async function renderRepositories() {
  try {
    const response = await fetch("events.json");

    if (!response.ok) {
      throw new Error(`Could not load repositories (${response.status})`);
    }

    const repositories = await response.json();

    if (!Array.isArray(repositories)) {
      throw new Error("Expected events.json to contain an array.");
    }

    repositoryList.replaceChildren();
    repositoryList.setAttribute("aria-busy", "false");

    if (repositories.length === 0) {
      const emptyItem = document.createElement("li");
      emptyItem.className = "status";
      emptyItem.textContent = "No starred repositories found.";
      repositoryList.append(emptyItem);
      return;
    }

    for (const repository of repositories) {
      const item = document.createElement("li");
      item.className = "repo-card";

      const name = typeof repository.repository === "string"
        ? repository.repository
        : "Unnamed repository";
      const url = typeof repository.url === "string"
        ? repository.url
        : "#";

      const heading = document.createElement("h2");
      const link = document.createElement("a");
      link.href = url;
      link.textContent = name;
      link.setAttribute("aria-label", `Open ${name} on GitHub`);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      heading.append(link);

      const description = document.createElement("p");
      description.textContent = typeof repository.description === "string"
        ? repository.description
        : "No description available.";

      const starredAt = document.createElement("p");
      starredAt.className = "starred-at";

      const time = document.createElement("time");
      if (typeof repository.starred_at === "string") {
        time.dateTime = repository.starred_at;
      }
      time.textContent = `Starred ${formatDate(repository.starred_at)}`;

      starredAt.append(time);
      item.append(heading, description, starredAt);
      repositoryList.append(item);
    }
  } catch (error) {
    repositoryList.setAttribute("aria-busy", "false");
    repositoryList.replaceChildren();

    const statusItem = document.createElement("li");
    statusItem.className = "status";
    statusItem.setAttribute("role", "alert");
    statusItem.textContent = "Unable to load starred repositories.";
    repositoryList.append(statusItem);

    console.error(error);
  }
}

renderRepositories();
