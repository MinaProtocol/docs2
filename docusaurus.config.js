require('dotenv').config();

const math = require('remark-math');
const katex = require('rehype-katex');
const { remarkIncludeCode } = require('./scripts/include-code.cjs');

// With JSDoc @type annotations, IDEs can provide config autocompletion
/** @type {import('@docusaurus/types').DocusaurusConfig} */
module.exports = {
  title: 'Mina Documentation',
  tagline: 'Website for documentation about Mina Protocol',
  url: 'https://docs.minaprotocol.com',
  baseUrl: '/',
  onBrokenMarkdownLinks: 'warn',
  onBrokenLinks: 'throw',
  favicon: 'img/favicon.ico',
  organizationName: 'o1-labs',
  projectName: 'docs2',
  trailingSlash: false,

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  plugins: [
    'docusaurus-plugin-sass',
    // Generates the daemon GraphQL API reference under
    // docs/node-developers/graphql-api/reference from the pinned schema copy in
    // static/graphql-api. Run `npm run generate-graphql-reference`; the output
    // is committed. See .github/workflows/check-daemon-schema.yml.
    [
      '@graphql-markdown/docusaurus',
      /** @type {import('@graphql-markdown/types').ConfigOptions} */
      {
        // The published schema cut down to the operations integrations use;
        // written by scripts/generate-daemon-reference-schema.mjs.
        schema: './node_modules/.cache/graphql-reference/daemon.graphql',
        rootPath: './docs',
        baseURL: 'node-developers/graphql-api/reference',
        linkRoot: '/',
        homepage: false,
        loaders: {
          GraphQLFileLoader: '@graphql-tools/graphql-file-loader',
        },
        diffMethod: 'FORCE',
        printTypeOptions: {
          deprecated: 'group',
          hierarchy: 'api',
        },
        docOptions: {
          index: true,
        },
        // Writes heading ids in the form this Docusaurus version understands;
        // see the header of the module.
        formatter: require.resolve('./scripts/graphql-markdown-formatter.cjs'),
        telemetry: false,
      },
    ],
    [
      '@graphql-markdown/docusaurus',
      /** @type {import('@graphql-markdown/types').ConfigOptions} */
      {
        // Second instance, for the Archive Node API schema; the CLI command
        // is `graphql-to-doc:archive-node-api`.
        id: 'archive-node-api',
        schema: './static/archive-node-api/schema.graphql',
        rootPath: './docs',
        baseURL: 'node-operators/data-and-history/archive-node-api/reference',
        linkRoot: '/',
        homepage: false,
        loaders: {
          GraphQLFileLoader: '@graphql-tools/graphql-file-loader',
        },
        diffMethod: 'FORCE',
        printTypeOptions: {
          deprecated: 'group',
          hierarchy: 'api',
        },
        docOptions: {
          index: true,
        },
        formatter: require.resolve('./scripts/graphql-markdown-formatter.cjs'),
        telemetry: false,
      },
    ],
    // Writes build/<route>.md, a markdown twin of every doc page, for agents.
    // See plugins/markdown-twins.cjs.
    require.resolve('./plugins/markdown-twins.cjs'),
    [
      '@docusaurus/plugin-client-redirects',
      {
        redirects: [
          {
            from: '/node-operators/scan-state',
            to: '/mina-protocol/scan-state',
          },
          {
            from: '/node-operators/time-locked-accounts',
            to: '/mina-protocol/time-locked-accounts',
          },
          {
            from: '/node-operators/lifecycle-of-a-payment',
            to: '/mina-protocol/lifecycle-of-a-payment',
          },
          {
            from: '/node-operators/sending-a-payment',
            to: '/mina-protocol/sending-a-payment',
          },
          {
            from: '/architecture/scan-state',
            to: '/mina-protocol/scan-state',
          },
          {
            from: '/architecture/snapps',
            to: '/zkapps/writing-a-zkapp',
          },
          {
            from: '/snapps',
            to: '/zkapps/writing-a-zkapp',
          },
          {
            from: '/node-developers/code-reviews',
            to: '/node-developers/code-review-guidelines',
          },
          {
            from: '/tutorials',
            to: '/zkapps/tutorials/',
          },
          {
            from: '/zkapps/simple-anonymous-message-board-tutorial',
            to: '/zkapps/tutorials/anonymous-message-board',
          },
          {
            from: '/architecture/snark-workers',
            to: '/mina-protocol/snark-workers',
          },
          {
            from: '/architecture/timelock',
            to: '/mina-protocol/time-locked-accounts',
          },
          {
            from: '/architecture',
            to: '/node-operators/block-producer-node/getting-started',
          },
          {
            from: '/advanced',
            to: '/node-operators/block-producer-node/getting-started',
          },
          {
            from: '/node-operators/delegation',
            to: '/node-operators/delegation-program/foundation-delegation-program',
          },
          {
            from: '/contributing',
            to: '/node-developers/contributing',
          },
          {
            from: '/node-developers/directory-structure',
            to: '/node-developers/repository-structure',
          },
          {
            from: '/node-developers/bip44-information',
            to: '/node-developers/bip44',
          },
          {
            from: '/keypair',
            to: '/node-operators/validator-node/generating-a-keypair',
          },
          {
            from: '/connecting',
            to: '/node-operators/validator-node/connecting-to-the-network',
          },
          {
            from: '/staking',
            to: '/node-operators/validator-node/staking-and-snarking',
          },
          {
            from: '/cli-reference',
            to: '/node-operators/reference/mina-cli-reference',
          },
          {
            from: '/advanced/staking-service-guidelines',
            to: '/node-operators/block-producer-node/staking-service-guidelines',
          },
          {
            from: '/advanced/using-mina/staking',
            to: '/node-operators/validator-node/staking-and-snarking',
          },
          {
            from: '/participate/reporting',
            to: '/participate/bugs-and-feature-requests',
          },
          {
            from: '/mina-glossary',
            to: '/glossary',
          },
          {
            from: '/node-operators/operating-for-data',
            to: '/node-operators/validator-node/querying-data',
          },
          {
            from: '/node-operators/getting-started/requirements',
            to: '/node-operators/validator-node/requirements',
          },
          {
            from: '/node-operators/getting-started/generating-a-keypair',
            to: '/node-operators/validator-node/generating-a-keypair',
          },
          {
            from: '/node-operators/getting-started',
            to: '/node-operators/validator-node',
          },
          {
            from: '/node-operators/data-and-history/querying-data',
            to: '/node-operators/validator-node/querying-data',
          },
          {
            from: '/node-operators/operating/staking-and-snarking',
            to: '/node-operators/validator-node/staking-and-snarking',
          },
          {
            from: '/node-operators/operating/logging',
            to: '/node-operators/validator-node/logging',
          },
          {
            from: '/node-operators/operating',
            to: '/node-operators/validator-node',
          },
          {
            from: '/node-operators/cli-reference',
            to: '/node-operators/reference/mina-cli-reference',
          },
          {
            from: '/node-operators/uptime-system',
            to: '/node-operators/delegation-program/uptime-tracking-system',
          },
          {
            from: '/node-operators/connecting-devnet',
            to: '/node-operators/validator-node/connecting-to-the-network',
          },
          {
            from: '/node-operators/block-producer-node/connecting-to-the-network',
            to: '/node-operators/validator-node/connecting-to-the-network',
          },
          {
            from: '/node-operators/block-producer-node/connecting-to-devnet',
            to: '/node-operators/validator-node/connecting-to-the-network',
          },
          {
            from: '/node-operators/ledger-app-mina',
            to: '/using-mina/ledger-hardware-wallet',
          },
          {
            from: '/advanced/ledger-app-mina',
            to: '/using-mina/ledger-hardware-wallet',
          },
          {
            from: '/node-operators/timelock',
            to: '/mina-protocol/time-locked-accounts',
          },
          {
            from: '/node-operators/keypair',
            to: '/node-operators/validator-node/generating-a-keypair',
          },
          {
            from: '/node-operators/connecting',
            to: '/node-operators/validator-node/connecting-to-the-network',
          },
          {
            from: '/node-operators/send-payment',
            to: '/mina-protocol/sending-a-payment',
          },
          {
            from: '/node-operators/staking',
            to: '/node-operators/validator-node/staking-and-snarking',
          },
          {
            from: '/exchange-operators/exchange-faq',
            to: '/node-operators/faq',
          },
          {
            from: '/exchange-operators/faq',
            to: '/node-operators/faq',
          },
          {
            from: '/exchange-operators',
            to: '/node-operators/exchange-operators',
          },
          {
            from: '/exchange-operators/rosetta/run-with-docker',
            to: '/node-operators/rosetta/run-with-docker',
          },
          {
            from: '/exchange-operators/rosetta/docker-compose',
            to: '/node-operators/rosetta/docker-compose',
          },
          {
            from: '/exchange-operators/rosetta/build-from-sources',
            to: '/node-operators/rosetta/build-from-sources',
          },
          {
            from: '/exchange-operators/rosetta/send-requests',
            to: '/node-operators/rosetta/samples/requests',
          },
          {
            from: '/node-operators/rosetta/send-requests',
            to: '/node-operators/rosetta/samples/requests',
          },
          {
            from: '/exchange-operators/rosetta/samples',
            to: '/node-operators/rosetta/samples',
          },
          {
            from: '/exchange-operators/rosetta/samples/requests',
            to: '/node-operators/rosetta/samples/requests',
          },
          {
            from: '/exchange-operators/rosetta/samples/using-signer',
            to: '/node-operators/mina-signer',
          },
          {
            from: '/node-operators/rosetta/samples/using-signer',
            to: '/node-operators/mina-signer',
          },
          {
            from: '/node-operators/reference/mina-signer',
            to: '/node-operators/mina-signer',
          },
          {
            from: '/exchange-operators/rosetta/samples/scan-blocks',
            to: '/node-operators/rosetta/samples/scan-blocks',
          },
          {
            from: '/exchange-operators/rosetta/samples/track-deposits',
            to: '/node-operators/rosetta/samples/track-deposits',
          },
          {
            from: '/exchange-operators/rosetta/samples/send-transactions',
            to: '/node-operators/rosetta/samples/send-transactions',
          },
          {
            from: '/berkeley-upgrade/requirements',
            to: '/network-upgrades/berkeley/requirements',
          },
          {
            from: '/berkeley-upgrade/upgrade-steps',
            to: '/network-upgrades/berkeley/upgrade-steps',
          },
          {
            from: '/berkeley-upgrade/flags-configs',
            to: '/network-upgrades/berkeley/flags-configs',
          },
          {
            from: '/node-operators/flags-configs',
            to: '/network-upgrades/berkeley/flags-configs',
          },
          {
            from: '/berkeley-upgrade/appendix',
            to: '/network-upgrades/berkeley/appendix',
          },
          {
            from: '/berkeley-upgrade/archive-migration',
            to: '/network-upgrades/berkeley/archive-migration',
          },
          {
            from: '/berkeley-upgrade/archive-migration/understanding-archive-migration',
            to: '/network-upgrades/berkeley/archive-migration/understanding-archive-migration',
          },
          {
            from: '/berkeley-upgrade/archive-migration/archive-migration-prerequisites',
            to: '/network-upgrades/berkeley/archive-migration/archive-migration-prerequisites',
          },
          {
            from: '/berkeley-upgrade/archive-migration/archive-migration-installation',
            to: '/network-upgrades/berkeley/archive-migration/archive-migration-installation',
          },
          {
            from: '/berkeley-upgrade/archive-migration/migrating-archive-database-to-berkeley',
            to: '/network-upgrades/berkeley/archive-migration/migrating-archive-database-to-berkeley',
          },
          {
            from: '/berkeley-upgrade/archive-migration/mainnet-database-maintenance',
            to: '/network-upgrades/berkeley/archive-migration/mainnet-database-maintenance',
          },
          {
            from: '/berkeley-upgrade/archive-migration/debian-example',
            to: '/network-upgrades/berkeley/archive-migration/debian-example',
          },
          {
            from: '/berkeley-upgrade/archive-migration/docker-example',
            to: '/network-upgrades/berkeley/archive-migration/debian-example',
          },
          {
            from: '/berkeley-upgrade/archive-migration/appendix',
            to: '/network-upgrades/berkeley/archive-migration/appendix',
          },
          {
            from: '/mesa-upgrade/preflight-network',
            to: '/network-upgrades/mesa/archived-networks',
          },
          {
            from: '/network-upgrades/mesa/preflight-network',
            to: '/network-upgrades/mesa/archived-networks',
          },
          {
            from: '/network-upgrades/mesa/preflight-setup',
            to: '/network-upgrades/mesa/mesa-trail',
          },
          {
            from: '/mesa-upgrade/archive-upgrade',
            to: '/network-upgrades/mesa/archive-upgrade',
          },
          {
            from: '/mesa-upgrade/fork-schedule',
            to: '/network-upgrades/mesa/fork-schedule',
          },
          {
            from: '/mesa-upgrade/flags-configs',
            to: '/network-upgrades/mesa/upgrade-steps/post-upgrade',
          },
          {
            from: '/mesa-upgrade/appendix',
            to: '/network-upgrades/mesa/appendix/archive-node-schema-changes',
          },
          {
            from: '/network-upgrades/mesa/appendix',
            to: '/network-upgrades/mesa/appendix/archive-node-schema-changes',
          },
          // Redirect removed — /network-upgrades/mesa/fork-schedule now resolves to the restored standalone page.
          {
            from: '/network-upgrades/mesa/upgrade-modes-details',
            to: '/network-upgrades/mesa/appendix/upgrade-modes-details',
          },
          {
            from: '/network-upgrades/mesa/docker-compose-quickstart',
            to: '/network-upgrades/mesa/appendix/automode-docker-compose-quickstart',
          },
          {
            from: '/network-upgrades/mesa/replayer',
            to: '/node-operators/archive-node/replayer',
          },
          {
            from: '/mesa-upgrade/upgrade-steps/state-finalization',
            to: '/network-upgrades/mesa/upgrade-steps/state-finalization',
          },
          {
            from: '/mesa-upgrade/upgrade-steps/upgrade',
            to: '/network-upgrades/mesa/upgrade-steps/upgrade',
          },
          {
            from: '/mesa-upgrade/upgrade-steps/post-upgrade',
            to: '/network-upgrades/mesa/upgrade-steps/post-upgrade',
          },
          {
            from: '/node-operators/requirements',
            to: '/node-operators/validator-node/requirements',
          },
          {
            from: '/node-operators/generating-a-keypair',
            to: '/node-operators/validator-node/generating-a-keypair',
          },
          {
            from: '/node-operators/staking-service-guidelines',
            to: '/node-operators/block-producer-node/staking-service-guidelines',
          },
          {
            from: '/node-operators/staking-and-snarking',
            to: '/node-operators/validator-node/staking-and-snarking',
          },
          {
            from: '/node-operators/logging',
            to: '/node-operators/validator-node/logging',
          },
          {
            from: '/node-operators/mina-cli-reference',
            to: '/node-operators/reference/mina-cli-reference',
          },
          {
            from: '/node-operators/reference/troubleshooting',
            to: '/node-operators/troubleshooting',
          },
          {
            from: '/node-operators/reference/faq',
            to: '/node-operators/faq',
          },
          {
            from: '/node-operators/delegation-program/bp-sidecar',
            to: '/node-operators/delegation-program/uptime-tracking-system',
          },
        ],
      },
    ],
    function GoogleAnalyticsPlugin() {
      return {
        name: 'google-analytics-head-injection',
        injectHtmlTags() {
          return {
            headTags: [
              `
                <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                })(window,document,'script','dataLayer','GTM-MJBCZX9');</script>
                `,
              `
                <script>
                  (function(h,o,t,j,a,r){
                    h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
                    h._hjSettings={hjid:3229818,hjsv:6};
                    a=o.getElementsByTagName('head')[0];
                    r=o.createElement('script');r.async=1;
                    r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
                    a.appendChild(r);
                  })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
                </script>
                `,
            ],
            preBodyTags: [
              `
                <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-MJBCZX9"
                height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
                `,
            ],
          };
        },
      };
    },
  ],

  presets: [
    [
      '@docusaurus/preset-classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          path: './docs',
          routeBasePath: '/',
          sidebarPath: require.resolve('./sidebars.js'),
          editUrl: 'https://github.com/MinaProtocol/docs2/edit/main',
          // `#include_code <region> <path> <lang>` -> code block from an example
          // source. See scripts/include-code.cjs.
          remarkPlugins: [math, remarkIncludeCode],
          rehypePlugins: [katex],
          admonitions: {
            keywords: [
              'note',
              'tip',
              'info',
              'warning',
              'danger',
              'experimental',
              'successTip',
            ],
          },
        },
        theme: {
          customCss: [require.resolve('./src/scss/custom.scss')],
        },
      }),
    ],
  ],

  stylesheets: [
    {
      href: 'https://cdn.jsdelivr.net/npm/katex@0.13.24/dist/katex.min.css',
      type: 'text/css',
      integrity:
        'sha384-odtC+0UGzzFL/6PNoE8rX/SPcQDXBJ+uRepguP4QkPCm2LBxH3FA3y+fKSiJ+AmM',
      crossorigin: 'anonymous',
    },
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      metadata: [
        {
          name: 'keywords',
          content:
            'Snarkyjs, o1js, ZkApps, Zero Knowledge Proofs, Zkp, Smart Contracts',
        },
        {
          name: 'image',
          property: 'image',
          content: 'https://docs.minaprotocol.com/img/common/mina-logo.png',
        },
        {
          name: 'og:image',
          property: 'og:image',
          content: 'https://docs.minaprotocol.com/img/common/mina-logo.png',
        },
        {
          name: 'twitter:image',
          property: 'twitter:image',
          content: 'https://docs.minaprotocol.com/img/common/mina-logo.png',
        },
        { name: 'twitter:title', content: 'Mina Documentation' },
        {
          name: 'twitter:description',
          content: 'Website for documentation about Mina Protocol',
        },
      ],

      navbar: {
        logo: {
          alt: 'Mina Logo',
          src: 'svg/common/mina_logo.svg',
          href: '/',
        },
        items: [
          {
            type: 'html',
            position: 'left',
            className: 'navbar-docs-copy',
            value: `<a href="/"><h3 style="margin:0">Docs</h3></a>`,
          },

          {
            type: 'search',
            position: 'left',
          },
          {
            type: 'html',
            position: 'right',
            value: `<a href="https://github.com/MinaProtocol/docs2/"><img class="navbar-icon" src="/svg/socials/github_24x24.svg"/></a>`,
          },
          {
            type: 'html',
            position: 'right',
            value: `<a href="https://bit.ly/MinaDiscord"><img class="navbar-icon" src="/svg/socials/discord_dark_24x24.svg"/></a>`,
          },
        ],
      },

      docs: {
        sidebar: {
          autoCollapseCategories: true,
        },
      },

      prism: {
        theme: require('prism-react-renderer').themes.oceanicNext,
      },

      colorMode: {
        defaultMode: 'light',
        disableSwitch: true,
        respectPrefersColorScheme: false,
      },
      algolia: {
        appId: process.env.ALGOLIA_APP_ID ?? 'mina-appId',
        apiKey: process.env.ALGOLIA_SEARCH_API_KEY ?? 'mina-apiKey',
        indexName: 'mina',
        contextualSearch: false,
      },
    }),
};
