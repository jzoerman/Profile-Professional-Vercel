// Bash examples, section notes and search terms from Docker-Cheat-Sheet.html.
export const topics = [
  {
    id: 'image-cleanup', name: 'Image cleanup', icon: 'broom', color: 'blue',
    docs: 'https://docs.docker.com/reference/cli/docker/image/prune/',
    intro: "To keep rollback tags like `:dev` and `:previous-dev`, use `docker image prune` without `-a`.",
    items: [
      {
        id: 'disk-usage', cmd: "docker system df",
        brief: "Check disk use and estimated reclaimable space before and after cleanup.",
        keywords: "storage usage free size",
      },
      {
        id: 'dangling', cmd: "docker image ls -f dangling=true",
        brief: "List untagged images such as `<none>:<none>`. A container may still use one.",
        keywords: "inspect preview list old orphan dangling=true",
      },
      {
        id: 'image-prune', cmd: "docker image prune",
        brief: "Remove dangling images that no container uses. Keep all tagged builds.",
        keywords: "delete dangling untagged <none> previous-dev dev old rollback",
      },
      {
        id: 'image-prune-week', cmd: "docker image prune --filter \"until=168h\"",
        brief: "Remove dangling images created more than 7 days ago. Docker uses the image creation date.",
        keywords: "week old older delete untagged",
      },
      {
        id: 'image-prune-all', cmd: "docker image prune -a",
        brief: "Remove all unused images, even tagged rollback builds. Stopped containers still count as references.",
        keywords: "all unused previous-dev delete",
        warn: "Can delete tagged rollback images",
      },
      {
        id: 'image-rm', cmd: "docker image rm api:old",
        brief: "Remove one local tag. Docker can also delete the image if this was its last tag.",
        keywords: "rmi delete specific single",
      },
    ],
  },
  {
    id: 'system-cleanup', name: 'System cleanup', icon: 'drive', color: 'violet',
    docs: 'https://docs.docker.com/reference/cli/docker/system/prune/',
    intro: "Pruning affects all projects on the selected host. Check `docker context show` first. On prune commands, `-f` skips confirmation.",
    items: [
      {
        id: 'disk-usage-verbose', cmd: "docker system df -v",
        brief: "See individual images, shared layers, containers, local volumes and build cache.",
        keywords: "disk space storage size verbose",
      },
      {
        id: 'builder-prune', cmd: "docker builder prune",
        brief: "Clear dangling build cache. Future builds may take longer.",
        keywords: "cleanup layers clear delete free",
      },
      {
        id: 'builder-prune-all', cmd: "docker builder prune -a",
        brief: "Clear all unused build cache. Docker keeps the built images.",
        keywords: "clear delete free layers",
      },
      {
        id: 'buildx-du', cmd: "docker buildx du",
        brief: "Check disk use and reclaimable cache for the selected Buildx builder.",
        keywords: "storage size",
      },
      {
        id: 'buildx-prune', cmd: "docker buildx prune",
        brief: "Clear eligible cache for the selected Buildx builder. Check the builder with `docker buildx ls` first.",
        keywords: "clear remove free",
      },
      {
        id: 'container-prune', cmd: "docker container prune",
        brief: "Delete all stopped containers and their writable layers. Mounted volumes remain.",
        keywords: "rm exited old delete",
        warn: "Deletes writable layers of stopped containers",
      },
      {
        id: 'container-prune-week', cmd: "docker container prune --filter \"until=168h\"",
        brief: "Delete stopped containers created over a week ago, even if they stopped today.",
        keywords: "old 7 days rm",
        warn: "Checks creation time, even for containers stopped today",
      },
      {
        id: 'network-prune', cmd: "docker network prune",
        brief: "Delete custom networks with no attached containers.",
        keywords: "orphan unused",
      },
      {
        id: 'system-prune', cmd: "docker system prune",
        brief: "Remove stopped containers, unused networks, dangling images and unused build cache. Keep volumes.",
        keywords: "disk space free delete all",
        warn: "Removes stopped containers across projects",
      },
      {
        id: 'system-prune-all', cmd: "docker system prune -a",
        brief: "Remove stopped containers, unused networks, unused build cache and all unused images, even tagged ones. Volumes stay.",
        keywords: "disk space free all rollback delete",
        warn: "Can remove stopped containers and tagged images across projects",
      },
      {
        id: 'system-prune-volumes', cmd: "docker system prune --volumes",
        brief: "Run the default system prune and delete unused anonymous volumes. Back up their data first.",
        keywords: "disk space free delete data",
        warn: "Back up data in unused anonymous volumes first",
      },
    ],
  },
  {
    id: 'containers', name: 'Containers', icon: 'container', color: 'green',
    docs: 'https://docs.docker.com/reference/cli/docker/container/',
    intro: "Use a container name or ID from `docker ps -a`. The example image `api:dev` listens on port 8080.",
    items: [
      {
        id: 'ps', cmd: "docker ps",
        brief: "List running containers, their status and published ports.",
        keywords: "ls list active",
      },
      {
        id: 'ps-all', cmd: "docker ps -a",
        brief: "Include stopped containers and their exit codes.",
        keywords: "ls list all exited",
      },
      {
        id: 'ps-ancestor', cmd: "docker ps -a --filter ancestor=api:dev",
        brief: "Find containers using this image or its descendants, including stopped ones.",
        keywords: "dependencies in use reference",
      },
      {
        id: 'run', cmd: "docker run -d --name api -p 127.0.0.1:8080:8080 api:dev",
        brief: "Create a background container. Map host port 8080 on loopback to container port 8080.",
        keywords: "start localhost publish detached",
      },
      {
        id: 'run-worker', cmd: "docker run -d --name worker --env-file .env --restart unless-stopped api:dev",
        brief: "Start a container named `worker` with settings from `.env`. Restart it automatically unless manually stopped.",
        keywords: "policy environment",
      },
      {
        id: 'run-shell', cmd: "docker run --rm -it alpine:latest sh",
        brief: "Start a temporary interactive shell. Docker removes the container on exit.",
        keywords: "test disposable terminal",
      },
      {
        id: 'stop', cmd: "docker stop api",
        brief: "Ask the process to exit, then force it to stop if the timeout expires.",
        keywords: "shutdown",
      },
      {
        id: 'start', cmd: "docker start api",
        brief: "Start the existing stopped container with its original settings.",
        keywords: "resume",
      },
      {
        id: 'restart', cmd: "docker restart api",
        brief: "Stop and start the same container. It keeps its original image.",
        keywords: "reboot",
      },
      {
        id: 'rename', cmd: "docker rename api api-old",
        brief: "Change a container’s name without rebuilding it.",
      },
      {
        id: 'rm', cmd: "docker rm api-old",
        brief: "Remove a stopped container and its writable layer. Keep mounted volumes.",
        keywords: "delete remove",
        warn: "Removes the container’s writable layer",
      },
    ],
  },
  {
    id: 'images', name: 'Images & builds', icon: 'layers', color: 'blue',
    docs: 'https://docs.docker.com/reference/cli/docker/image/',
    intro: "Replace `api:dev` with your image and tag. Before rebuilding, tag the current build if you want a rollback option.",
    items: [
      {
        id: 'image-ls', cmd: "docker image ls",
        brief: "List local images with repository, tag, ID and size.",
        keywords: "images list show",
      },
      {
        id: 'image-ls-all', cmd: "docker image ls -a",
        brief: "Include intermediate and untagged images.",
        keywords: "all dangling <none>",
      },
      {
        id: 'tag-rollback', cmd: "docker tag api:dev api:previous-dev",
        brief: "Point the rollback tag at the current build. This moves the tag if it already exists.",
        keywords: "backup save previous",
      },
      {
        id: 'build', cmd: "docker build -t api:dev .",
        brief: "Build from the Dockerfile using the current directory as context.",
        keywords: "create image compile",
      },
      {
        id: 'build-file', cmd: "docker build -f src/Api/Dockerfile -t api:dev .",
        brief: "Use a Dockerfile in a subdirectory while keeping the repository root as context.",
        keywords: "dotnet .net path",
      },
      {
        id: 'build-fresh', cmd: "docker build --pull --no-cache -t api:dev .",
        brief: "Check for newer base images and rebuild without reusing cached layers.",
        keywords: "clean fresh rebuild",
      },
      {
        id: 'image-inspect', cmd: "docker image inspect api:dev",
        brief: "Read image metadata, including its entrypoint and default command.",
        keywords: "details cmd",
      },
      {
        id: 'image-history', cmd: "docker image history api:dev",
        brief: "Trace layers and their sizes to investigate a large build.",
        keywords: "size disk space",
      },
      {
        id: 'pull', cmd: "docker pull nginx:alpine",
        brief: "Download or refresh an image from a registry. Running containers keep their current image.",
        keywords: "update fetch",
      },
      {
        id: 'image-save', cmd: "docker image save -o rollback.tar api:previous-dev",
        brief: "Archive the tagged image to a file. Volume data stays out of the archive.",
        keywords: "backup export tar",
      },
      {
        id: 'image-load', cmd: "docker image load -i rollback.tar",
        brief: "Restore the image and its tag from the saved archive.",
        keywords: "import backup tar",
      },
      {
        id: 'login', cmd: "docker login registry.example.com",
        brief: "Sign in at the prompt. Replace `registry.example.com` with your registry host.",
        keywords: "auth credentials",
      },
      {
        id: 'tag-publish', cmd: "docker tag api:dev registry.example.com/team/api:v1",
        brief: "Give the local image a registry path and version tag.",
        keywords: "push registry publish",
      },
      {
        id: 'push', cmd: "docker push registry.example.com/team/api:v1",
        brief: "Upload this tag. Check the repository, visibility and image contents first.",
        keywords: "publish registry",
        warn: "Check the repository, visibility and image contents first",
      },
      {
        id: 'logout', cmd: "docker logout registry.example.com",
        brief: "Sign out of the specified registry.",
        keywords: "auth credentials",
      },
    ],
  },
  {
    id: 'compose', name: 'Docker Compose', icon: 'all', color: 'violet',
    docs: 'https://docs.docker.com/reference/cli/docker/compose/',
    intro: "Run these from the project directory. Use the service name from `compose.yaml` in place of `api`.",
    items: [
      {
        id: 'compose-config', cmd: "docker compose config -q",
        brief: "Validate the Compose configuration without printing resolved values.",
        keywords: "check verify yaml",
      },
      {
        id: 'compose-services', cmd: "docker compose config --services",
        brief: "List service names from the resolved configuration.",
        keywords: "ls list",
      },
      {
        id: 'compose-up', cmd: "docker compose up -d",
        brief: "Create or update services in the background. Apply changed settings or images.",
        keywords: "start launch detached deploy env",
      },
      {
        id: 'compose-build', cmd: "docker compose up -d --build",
        brief: "Build service images before starting the stack.",
        keywords: "rebuild deploy",
      },
      {
        id: 'compose-rebuild', cmd: "docker compose up -d --build --no-deps api",
        brief: "Rebuild and start one service without starting its dependencies.",
        keywords: "single update deploy",
      },
      {
        id: 'compose-ps', cmd: "docker compose ps -a",
        brief: "List running and stopped containers for this project.",
        keywords: "status list exited",
      },
      {
        id: 'compose-logs', cmd: "docker compose logs -f --tail 100 api",
        brief: "Read the last 100 log lines, then follow new output. Omit `api` for all services.",
        keywords: "debug stream live",
      },
      {
        id: 'compose-exec', cmd: "docker compose exec api sh",
        brief: "Open a shell in a running service container if the image includes `sh`.",
        keywords: "interactive terminal",
      },
      {
        id: 'compose-pull', cmd: "docker compose pull",
        brief: "Fetch configured service images. Run `docker compose up -d` to apply changes.",
        keywords: "update refresh",
      },
      {
        id: 'compose-restart', cmd: "docker compose restart api",
        brief: "Restart one service with its existing settings. Use `up -d` for configuration changes.",
        keywords: "environment env",
      },
      {
        id: 'compose-stop', cmd: "docker compose stop",
        brief: "Stop project containers so you can start them again later.",
        keywords: "pause shutdown",
      },
      {
        id: 'compose-start', cmd: "docker compose start",
        brief: "Start existing stopped service containers.",
        keywords: "resume",
      },
      {
        id: 'compose-down', cmd: "docker compose down",
        brief: "Remove project containers and project networks. Volumes remain, but a later `up` won’t automatically reuse anonymous ones.",
        keywords: "delete teardown cleanup",
        warn: "A later up may not reuse anonymous volumes",
      },
      {
        id: 'compose-down-volumes', cmd: "docker compose down -v",
        brief: "Tear down the project and delete declared named volumes and attached anonymous volumes. External volumes stay.",
        keywords: "delete teardown cleanup reset data",
        warn: "Deletes project volumes and their data",
      },
    ],
  },
  {
    id: 'debug', name: 'Logs & debugging', icon: 'pulse', color: 'orange',
    docs: 'https://docs.docker.com/reference/cli/docker/container/logs/',
    intro: "Start with logs and the exit code. Press `Ctrl+C` to leave a log stream. Redact secrets before sharing output.",
    items: [
      {
        id: 'logs', cmd: "docker logs --tail 100 api",
        brief: "Read the most recent 100 lines from the container.",
        keywords: "last output",
      },
      {
        id: 'logs-follow', cmd: "docker logs -f --since 10m api",
        brief: "Show the past 10 minutes and follow new messages.",
        keywords: "tail follow live stream",
      },
      {
        id: 'exec', cmd: "docker exec -it api sh",
        brief: "Open an interactive shell in a running container. Minimal images may lack a shell.",
        keywords: "bash terminal connect",
      },
      {
        id: 'inspect-exit', cmd: "docker inspect -f '{{.State.ExitCode}}' api",
        brief: "Read the last exit code of a stopped container.",
        keywords: "crash error exited",
      },
      {
        id: 'inspect-oom', cmd: "docker inspect -f '{{.State.OOMKilled}}' api",
        brief: "Check whether the kernel killed the container for running out of memory.",
        keywords: "oom crash ram 137",
      },
      {
        id: 'stats', cmd: "docker stats --no-stream",
        brief: "Take one CPU, memory, network and disk I/O snapshot. Omit `--no-stream` for live updates.",
        keywords: "performance usage monitor ram",
      },
      {
        id: 'top', cmd: "docker top api",
        brief: "List processes running inside the container.",
        keywords: "ps",
      },
      {
        id: 'diff', cmd: "docker diff api",
        brief: "Show added, changed and deleted paths in the container’s writable layer.",
        keywords: "files changes",
      },
      {
        id: 'cp', cmd: "docker cp api:/app/logs ./api-logs",
        brief: "Copy a log directory from a running or stopped container to the host.",
        keywords: "files copy export",
      },
      {
        id: 'events', cmd: "docker events --since 10m",
        brief: "Show recent daemon events, then watch for new starts, stops and failures.",
        keywords: "monitor stream status",
      },
    ],
  },
  {
    id: 'volumes', name: 'Volumes', icon: 'database', color: 'green',
    docs: 'https://docs.docker.com/reference/cli/docker/volume/prune/',
    intro: "Unused volumes can still hold database files. Check the mounts and verify a backup before deleting data.",
    items: [
      {
        id: 'volume-ls', cmd: "docker volume ls",
        brief: "List named and anonymous Docker volumes.",
        keywords: "list storage",
      },
      {
        id: 'volume-inspect', cmd: "docker volume inspect appdata",
        brief: "Show a volume’s driver, mount point and labels.",
        keywords: "location path storage",
      },
      {
        id: 'ps-volume', cmd: "docker ps -a --filter volume=appdata",
        brief: "Find running and stopped containers that reference this volume.",
        keywords: "mounts in use",
      },
      {
        id: 'volume-create', cmd: "docker volume create appdata",
        brief: "Create a named volume for persistent application files.",
        keywords: "storage",
      },
      {
        id: 'volume-read', cmd: "docker run --rm -v appdata:/data:ro alpine:latest ls -la /data",
        brief: "List files through a read-only mount. Verify the name first, as a typo can create an empty volume.",
        keywords: "inspect browse files mount",
      },
      {
        id: 'volume-unused', cmd: "docker volume ls -f dangling=true",
        brief: "List volumes with no container reference, including named volumes.",
        keywords: "unused preview orphan cleanup prune",
      },
      {
        id: 'volume-rm', cmd: "docker volume rm appdata",
        brief: "Delete this volume and its contents if no container uses it.",
        keywords: "remove cleanup",
        warn: "Deletes the volume’s contents",
      },
      {
        id: 'volume-prune', cmd: "docker volume prune",
        brief: "Delete unused anonymous local volumes on current Docker engines. This can erase stored data.",
        keywords: "remove cleanup data",
        warn: "Can erase data in unused anonymous volumes",
      },
      {
        id: 'volume-prune-all', cmd: "docker volume prune -a",
        brief: "Delete unused local volumes, including named volumes. Requires Engine API 1.42 or later.",
        keywords: "remove all cleanup data",
        warn: "Can erase data in unused named volumes too",
      },
    ],
  },
  {
    id: 'networks', name: 'Networks & ports', icon: 'network', color: 'blue',
    docs: 'https://docs.docker.com/reference/cli/docker/network/',
    intro: "For local testing, bind published ports to `127.0.0.1`. On a custom bridge, containers can use each other’s names.",
    items: [
      {
        id: 'network-ls', cmd: "docker network ls",
        brief: "List networks and their drivers.",
        keywords: "list",
      },
      {
        id: 'port', cmd: "docker port api",
        brief: "Show the host address and port for each published container port.",
        keywords: "mapping localhost",
      },
      {
        id: 'network-inspect', cmd: "docker network inspect appnet",
        brief: "Check connected containers, IP addresses and subnet settings.",
        keywords: "dns address",
      },
      {
        id: 'network-create', cmd: "docker network create appnet",
        brief: "Create a user-defined bridge network with the default local driver.",
        keywords: "bridge",
      },
      {
        id: 'network-connect', cmd: "docker network connect appnet api",
        brief: "Attach an existing container to another network.",
        keywords: "join attach",
      },
      {
        id: 'network-disconnect', cmd: "docker network disconnect appnet api",
        brief: "Detach the container. Connections over that network will drop.",
        keywords: "detach",
      },
      {
        id: 'network-rm', cmd: "docker network rm appnet",
        brief: "Remove this custom network after disconnecting its containers.",
        keywords: "delete cleanup",
      },
    ],
  },
  {
    id: 'engine', name: 'Engine & context', icon: 'terminal', color: 'violet',
    docs: 'https://docs.docker.com/reference/cli/docker/context/',
    intro: "Confirm which daemon receives your commands, especially when you switch between local and remote hosts.",
    items: [
      {
        id: 'version', cmd: "docker version",
        brief: "Check the client, server and Engine API versions.",
        keywords: "diagnose daemon",
      },
      {
        id: 'info', cmd: "docker info",
        brief: "Inspect daemon settings, storage driver and system resources.",
        keywords: "status disk",
      },
      {
        id: 'compose-version', cmd: "docker compose version",
        brief: "Check which Compose plugin is installed.",
        keywords: "plugin",
      },
      {
        id: 'context-show', cmd: "docker context show",
        brief: "Print the current Docker context.",
        keywords: "host remote active",
      },
      {
        id: 'context-ls', cmd: "docker context ls",
        brief: "List contexts and their endpoints. The asterisk marks the active context.",
        keywords: "hosts remote list",
      },
      {
        id: 'context-default', cmd: "docker --context default ps",
        brief: "List running containers in the default context for this command only.",
        keywords: "switch local",
      },
      {
        id: 'prune-help', cmd: "docker image prune --help",
        brief: "Check supported flags without deleting anything. Add `--help` to any subcommand.",
        keywords: "options usage docs",
      },
    ],
  },
];
