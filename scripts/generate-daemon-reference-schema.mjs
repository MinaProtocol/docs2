#!/usr/bin/env node
/**
 * Writes the schema the daemon GraphQL reference is generated from: the
 * published SDL (static/graphql-api/schema.graphql) cut down to the operations
 * that integrations use, with every type those operations do not reach left
 * out.
 *
 * The reference documents the API that wallets, exchanges, explorers and
 * zkApps call: queries about the chain, accounts, tokens, the transaction pool
 * and the node's status, the subscriptions, and the mutations that submit a
 * transaction signed elsewhere. The other operations serve the node's own
 * operator on localhost and are not part of the integration contract. An
 * operation that a new daemon release adds stays out of the reference until it
 * is added to the list below.
 *
 * The published SDL and JSON files stay complete. The output goes to
 * node_modules/.cache, where the daemon instance of
 * @graphql-markdown/docusaurus in docusaurus.config.js reads it.
 * scripts/generate-graphql-reference.mjs runs this script after
 * scripts/generate-daemon-schema-sdl.mjs.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  GraphQLObjectType,
  GraphQLSchema,
  buildSchema,
  getNamedType,
  isInputObjectType,
  isInterfaceType,
  isObjectType,
  isUnionType,
  printSchema,
} from 'graphql';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = join(ROOT, 'static/graphql-api/schema.graphql');
const OUTPUT = join(
  ROOT,
  'node_modules/.cache/graphql-reference/daemon.graphql'
);

// The operations the reference documents, by root type.
const DOCUMENTED = {
  query: [
    // Node status
    'syncStatus',
    'daemonStatus',
    'bootstrapStatus',
    'version',
    'networkID',
    'signatureKind',
    'timeOffset',
    // Accounts and tokens
    'account',
    'accounts',
    'accountActions',
    'tokenOwner',
    'tokenAccounts',
    // Blocks and the chain
    'bestChain',
    'block',
    'genesisBlock',
    'protocolState',
    'genesisConstants',
    'blockchainVerificationKey',
    // Transactions and the pool
    'pooledUserCommands',
    'pooledZkappCommands',
    'transactionPoolStatus',
    'transactionStatus',
    'validatePayment',
    // SNARK work
    'snarkPool',
    'pendingSnarkWork',
    'snarkWorkRange',
    'scanState',
  ],
  mutation: [
    'sendPayment',
    'sendDelegation',
    'sendZkapp',
    'sendRosettaTransaction',
  ],
  subscription: ['newSyncUpdate', 'newBlock', 'chainReorganization'],
};

function filterRoot(type, names) {
  if (!type) return undefined;
  const config = type.toConfig();
  const fields = {};
  for (const name of names) {
    if (!(name in config.fields)) {
      throw new Error(`${type.name}.${name} is not in the schema`);
    }
    fields[name] = config.fields[name];
  }
  return new GraphQLObjectType({ ...config, fields });
}

// Every named type the given roots reach through fields, arguments,
// interfaces, union members and the implementations of reached interfaces.
function reachableTypes(schema, roots) {
  const seen = new Map();
  const visit = (type) => {
    const named = getNamedType(type);
    if (seen.has(named.name)) return;
    seen.set(named.name, named);
    if (isObjectType(named) || isInterfaceType(named)) {
      for (const field of Object.values(named.getFields())) {
        visit(field.type);
        for (const arg of field.args) visit(arg.type);
      }
      for (const iface of named.getInterfaces()) visit(iface);
    }
    if (isInterfaceType(named) || isUnionType(named)) {
      for (const possible of schema.getPossibleTypes(named)) visit(possible);
    }
    if (isInputObjectType(named)) {
      for (const field of Object.values(named.getFields())) visit(field.type);
    }
  };
  for (const root of roots) {
    for (const field of Object.values(root.getFields())) {
      visit(field.type);
      for (const arg of field.args) visit(arg.type);
    }
  }
  return [...seen.values()];
}

const schema = buildSchema(await readFile(SOURCE, 'utf8'));
const query = filterRoot(schema.getQueryType(), DOCUMENTED.query);
const mutation = filterRoot(schema.getMutationType(), DOCUMENTED.mutation);
const subscription = filterRoot(
  schema.getSubscriptionType(),
  DOCUMENTED.subscription
);
const roots = [query, mutation, subscription].filter(Boolean);
const rootNames = new Set(roots.map((root) => root.name));

const types = reachableTypes(schema, roots);
if (types.some((type) => rootNames.has(type.name))) {
  throw new Error('A documented type refers to a root type');
}
const documented = new GraphQLSchema({
  query,
  mutation,
  subscription,
  types,
  directives: schema.getDirectives(),
});

await mkdir(dirname(OUTPUT), { recursive: true });
await writeFile(OUTPUT, printSchema(documented) + '\n');

const count = (root) => Object.keys(root?.getFields() ?? {}).length;
const total = [
  schema.getQueryType(),
  schema.getMutationType(),
  schema.getSubscriptionType(),
].reduce((sum, root) => sum + count(root), 0);
const kept = roots.reduce((sum, root) => sum + count(root), 0);
console.log(
  `Wrote ${relative(ROOT, OUTPUT)}: ${kept} of ${total} operations, ` +
    `${types.length} types`
);
