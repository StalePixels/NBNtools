# NextBestNetwork Tools

Programs for NextBestNetwork (NBN), which sends files to the ZX Spectrum Next over WiFi.

## Clients

These run on the Next.

- **.nbnget** downloads a file. See [clients/nbnget/README.md](clients/nbnget/README.md).
- **.nbnshell** browses the folders on a server, and downloads files from them. See [clients/nbnshell/README.md](clients/nbnshell/README.md).

## Servers

These run on a bigger computer.

### PersonalServer

A file server for your own computer, on your home network. A Next can list, get and send files in the one folder you share, and make folders in it. Anyone who can reach the port can read and write that folder, so run it only on a network you trust.

`server/` is the server, and the library that the other NBN servers are built on. How to run it, its settings, its log and its commands are in [server/README.md](server/README.md).

### NBN PersonalServer desktop app

`desktop/` is the PersonalServer as an app for Windows, macOS and Linux, with a window to choose the shared folder, start and stop the server, and see the address to use on the Next. Download it from [nbn.zx.immo](https://nbn.zx.immo/personalserver/). How to install and use it is in [desktop/README.md](desktop/README.md).

## Licence

GNU Affero General Public License, version 3: see [LICENCE.md](LICENCE.md).
