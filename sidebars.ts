import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";

const sidebars: SidebarsConfig = {
  docs: [
    { type: "doc", id: "index", label: "Home" },
    {
      type: "category",
      label: "Getting Started",
      link: { type: "doc", id: "getting-started/index" },
      items: [
        "getting-started/workstation-setup",
        "getting-started/traefik",
        "getting-started/kubernetes-setup",
        "getting-started/windows-setup",
      ],
    },
    {
      type: "category",
      label: "Guides",
      items: [
        {
          type: "category",
          label: "Docker",
          link: { type: "doc", id: "guides/docker/intro" },
          items: [
            "guides/docker/compose-architecture",
            "guides/docker/volume-strategy",
            "guides/docker/licensing",
            "guides/docker/day-two-operations",
          ],
        },
        {
          type: "category",
          label: "Kubernetes",
          link: { type: "doc", id: "guides/kubernetes/intro" },
          items: [
            "guides/kubernetes/concepts",
            "guides/kubernetes/external-modules-s3",
            "guides/kubernetes/external-secrets",
            "guides/kubernetes/gitops-applicationsets",
            "guides/kubernetes/config-sync",
          ],
        },
        {
          type: "category",
          label: "Observability",
          link: { type: "doc", id: "guides/observability/intro" },
          items: [
            "guides/observability/gateway-telemetry",
            "guides/observability/metrics-stack",
            "guides/observability/logs",
          ],
        },
        {
          type: "category",
          label: "Version Control",
          link: { type: "doc", id: "guides/version-control/intro" },
          items: [
            "guides/version-control/initialize-repository",
            "guides/version-control/branching-strategy",
            "guides/version-control/create-a-branch",
            "guides/version-control/merge-a-pull-request",
          ],
        },
        "guides/deployment-patterns",
      ],
    },
    {
      type: "category",
      label: "Labs",
      items: [
        "labs/docker-ignition-lab",
        "labs/helm-ignition-lab",
        "labs/version-control-lab",
      ],
    },
    {
      type: "category",
      label: "Reference",
      items: [
        "reference/architecture-index",
        "reference/ignition-otel-properties",
        "reference/git-style-guide",
        "reference/resource-collections",
        "reference/docker-command-reference",
        "reference/kubernetes-sizing",
        "reference/values-layering",
      ],
    },
    {
      type: "category",
      label: "Tools",
      items: [
        "tools/overview",
        "tools/stoker-operator",
        "tools/ignition-lint",
      ],
    },
  ],
};

export default sidebars;
