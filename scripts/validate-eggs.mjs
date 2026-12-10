import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import YAML from "yaml"

const root = process.cwd()
const eggDirectories = fs
  .readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && /^nodejs-\d+$/.test(entry.name))
  .map((entry) => entry.name)
  .sort()

assert.ok(eggDirectories.length > 0, "no nodejs-* egg directories found")

const uuids = new Set()
let sharedInstallScript
let sharedStartupCommand

for (const directory of eggDirectories) {
  const file = path.join(root, directory, "egg.yaml")
  const egg = YAML.parse(fs.readFileSync(file, "utf8"))
  const expectedMajor = Number(directory.slice("nodejs-".length))

  assert.equal(egg.meta?.version, "PLCN_v3", `${file}: meta.version must be PLCN_v3`)
  assert.equal(
    egg.meta?.update_url,
    `https://raw.githubusercontent.com/TagamerStudio/pelican-eggs/main/${directory}/egg.yaml`,
    `${file}: meta.update_url is incorrect`,
  )
  assert.ok(egg.name, `${file}: name is required`)
  assert.ok(egg.author, `${file}: author is required`)
  assert.ok(egg.description, `${file}: description is required`)
  assert.match(egg.uuid, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i, `${file}: uuid is invalid`)
  assert.ok(!uuids.has(egg.uuid), `${file}: uuid is duplicated`)
  uuids.add(egg.uuid)

  const dockerImages = Object.entries(egg.docker_images ?? {})
  assert.equal(dockerImages.length, 1, `${file}: exactly one docker image is required`)
  const [imageName, imageUrl] = dockerImages[0]
  assert.match(String(imageUrl), new RegExp(`nodejs_${expectedMajor}$`), `${file}: runtime image must be Node ${expectedMajor}`)

  const installContainer = String(egg.scripts?.installation?.container ?? "")
  assert.match(
    installContainer,
    new RegExp(`^node:${expectedMajor}-`),
    `${file}: install container must match Node ${expectedMajor}`,
  )
  assert.equal(egg.scripts?.installation?.entrypoint, "bash", `${file}: install entrypoint must be bash`)
  assert.ok(egg.scripts?.installation?.script, `${file}: install script is required`)
  assert.ok(!egg.scripts.installation.script.includes("\r"), `${file}: install script contains CR characters`)
  assert.ok(!egg.scripts.installation.script.includes("UNNODE_PACKAGES"), `${file}: UNNODE_PACKAGES must not be used`)

  const startup = egg.startup_commands?.Default
  assert.ok(typeof startup === "string" && startup.length > 0, `${file}: startup command is required`)
  assert.ok(startup.includes("NODE_PACKAGES"), `${file}: startup command must reinstall NODE_PACKAGES on update`)
  assert.ok(startup.includes("npm start"), `${file}: startup command must prefer npm start`)

  const done = egg.config?.startup?.done
  assert.ok(Array.isArray(done) && done.length > 0, `${file}: config.startup.done is required`)
  assert.ok(done.includes("Ready in"), `${file}: config.startup.done must include Ready in`)

  assert.ok(Array.isArray(egg.variables), `${file}: variables must be a list`)
  assert.ok(!egg.variables.some((variable) => variable.env_variable === "UNNODE_PACKAGES"), `${file}: remove UNNODE_PACKAGES`)
  assert.ok(egg.variables.some((variable) => variable.env_variable === "NODE_PACKAGES"), `${file}: NODE_PACKAGES is required`)

  if (sharedInstallScript === undefined) sharedInstallScript = egg.scripts.installation.script
  else assert.equal(egg.scripts.installation.script, sharedInstallScript, `${file}: install script differs between eggs`)

  if (sharedStartupCommand === undefined) sharedStartupCommand = startup
  else assert.equal(startup, sharedStartupCommand, `${file}: startup command differs between eggs`)

  process.stdout.write(`ok ${directory} ${imageName}\n`)
}

process.stdout.write(`validated ${eggDirectories.length} eggs\n`)
