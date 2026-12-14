const ipaddr = require("ipaddr.js");
const dns = require("node:dns").promises;

const validateUrl = async (value) => {
  try {
    const url = new URL(value);

    if (!["http:", "https:"].includes(url.protocol)) {
      return { valid: false, message: "Only HTTP and HTTPS URLs are allowed." };
    }

    if (url.username || url.password) {
      return { valid: false, message: "URLs with credentials are not allowed." };
    }

    const hostname = url.hostname.toLowerCase();

    if (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname.endsWith(".local")
    ) {
      return { valid: false, message: "Local addresses are not allowed." };
    }

    let addresses;

    if (ipaddr.isValid(hostname)) {
      addresses = [hostname];
    } else {
      addresses = (await dns.lookup(hostname, { all: true })).map(
        (item) => item.address
      );
    }

    if (!addresses.length) {
      return { valid: false, message: "Hostname could not be resolved." };
    }

    const hasPrivateAddress = addresses.some((address) => {
      const parsed = ipaddr.parse(address);
      return parsed.range() !== "unicast";
    });

    if (hasPrivateAddress) {
      return { valid: false, message: "Private or reserved IP addresses are not allowed." };
    }

    return { valid: true };
  } catch (error) {
    return { valid: false, message: "Invalid or unreachable URL." };
  }
};

module.exports = validateUrl;