---
sidebar_position: 5
applies_to: [docker, kubernetes]
---

# Image Build or Config Sync

Ignition 8.3 keeps projects and gateway configuration as files on disk. That leaves two good ways to get them onto a gateway:

- **Custom image build**: bake the gateway, modules, projects, and config into your own container image. One image digest is one known state.
- **Config sync**: run the stock Ignition image, and copy projects and config from Git into the running gateway with a tool such as [Stoker](../tools/stoker-operator.md).

This page helps you choose between them, or combine them.

## Which one to use

| Your situation | Use |
| --- | --- |
| You must prove exactly what was deployed, with a signed and scanned artifact | Image build |
| The cluster can't reach a Git server | Image build |
| Projects change rarely | Image build |
| Projects or tags change every day | Config sync |
| Your team already deploys to Kubernetes from Git | Config sync |
| You need controlled module versions and fast project changes | [Both](#combine-them) |

If nothing in the first three rows applies to you, start with config sync. You can move to images later without changing the repository, because both read the same `projects/` and `config/resources/` directories.

## How they compare

| | Image build | Config sync |
| --- | --- | --- |
| To ship a change | Build, push, pull, restart the gateway | Commit; the gateway reloads without a restart |
| To roll back | Deploy the previous digest | Point at the previous commit or tag |
| What is running? | The image digest, if nothing changed the data volume since | The synced commit, if your tool records it. Stoker does; a hand-written script usually doesn't. |
| Ignition upgrades | A new build | Change the stock image tag; projects stay as they are |
| Access at runtime | Your image registry | Your Git server, with credentials to manage |
| Extra parts to run | A build pipeline and registry storage | A sync agent next to each gateway |
| Edits made on the gateway | Stay on the volume until you replace it | Stay until a sync overwrites the same file |

Neither approach stops someone from changing a gateway by hand. Restrict who can edit production gateways whichever one you choose.

## Custom image build

Copy the files into the same places Ignition reads them from:

```dockerfile
FROM inductiveautomation/ignition:8.3.11
COPY --chown=ignition:ignition services/ignition/projects/ /usr/local/bin/ignition/data/projects/
COPY --chown=ignition:ignition services/ignition/config/resources/core/ /usr/local/bin/ignition/data/config/resources/core/
```

:::warning A new image doesn't update an existing volume
Gateways keep `/usr/local/bin/ignition/data` on a volume, and the volume hides whatever the image has at that path. Docker copies the image's files into a named volume only when the volume is empty. Deploy version 2 of the image on the volume from version 1, and the gateway still runs the projects from version 1.

Plan for this before you choose image builds. Keep the files at another path in the image, and copy them onto the volume every time the container starts. On Kubernetes, use an init container for that step.
:::

### Why accept slower builds

Compliance is the main reason. An image gives an auditor one artifact to look at. You can scan it, sign it, attach a software bill of materials, and show that the digest approved in testing is the digest running in production.

The cost is speed. The Ignition image is several gigabytes, and even a one-line project change goes through a build, a push, and a pull.

An image also fits an air-gapped site well. Mirror it to the internal registry and the gateway needs nothing else. Config sync works there too, but you have to run an internal Git mirror.

## Config sync

The gateway runs the stock image. A tool next to it watches a Git ref, copies changed files into the data directory, and calls Ignition's scan APIs so the gateway loads them.

A branch or tag maps to an environment, and a pull request is the approval step. [Config Sync](./kubernetes/config-sync.md) covers the setup with Stoker, and with git-sync where you can't install an operator.

### Start from a local stack

[ignition-stack](https://knorrlabs.github.io/ignition-stack/) can take you from a gateway on your workstation to one that Stoker manages:

```shell
ignition-stack create demo --arch basic   # generate a local gateway and database
cd demo && docker compose up -d           # build your project in the Designer
ignition-stack pull                       # copy your work into services/
ignition-stack stoker --repo https://github.com/my-org/demo.git
```

The last command writes a `GatewaySync`, Helm values, and an API key for the cluster, plus a `stoker/README.md` with the remaining steps.

## Combine them

Put what changes rarely in the image and what changes often in Git:

- **In the image**: the Ignition version and third-party modules.
- **Synced from Git**: projects and gateway config.

Module versions are then as traceable as with a full image build, and a project change still ships in seconds. You record two versions for each deployment, the image digest and the Git commit, instead of one.

[External modules from S3](./kubernetes/external-modules-s3.md) is another way to deliver modules without a custom image.

## Keep passwords out of both

An image layer and a Git repository are both easy to copy and hard to erase. Database passwords in `config/resources` are encrypted, but by default every Ignition install uses the same key, so anyone with the files can recover them. Keep the image or repository private, and see [External Secrets](./kubernetes/external-secrets.md) for the credentials that Kubernetes can supply.

## Related

- [Volumes and Bind Mounts](./docker/volume-strategy.md): what lives on the data volume and why
- [Gateway Resource Collections](../reference/resource-collections.md): how to keep per-environment settings apart
- [Branching Strategy](./version-control/branching-strategy.md): how changes reach the branch you deploy
- [GitOps with ApplicationSets](./kubernetes/gitops-applicationsets.md): roll either pattern out across clusters
