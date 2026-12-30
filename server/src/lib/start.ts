import * as net from 'node:net';
import { loadConfig, type Config } from './Config.js';
import { log, logError, logWarn } from './Logger.js';
import { Session, type ServerClass } from './Session.js';

export type AddressAction = 'allow' | 'deny' | null;

// Optional rules for client addresses. A program with no rules leaves them out.
export interface AddressAccess {
  // Asked once for each connection: 'allow' skips MAXPERIP, 'deny' closes the
  //    connection at once, and null is the normal limits.
  action?(address: string): AddressAction;
  // Told of each connection that a limit refuses. Not of a denied one.
  refused?(address: string, limit: 'MAXCONNS' | 'MAXPERIP'): void;
}

// With no config, the settings come from the NBN_ environment variables.
export const startServer = (ServerType: ServerClass, config: Config = loadConfig(), access: AddressAccess = {}): net.Server => {
  const perAddress = new Map<string, number>();
  let open = 0;

  // 'connection' listener.
  const server  = net.createServer((socket) => {
    log('Client connected');

    socket.on('end', () => {
      log('Socket closed');
    });
  });

  server.listen(config.PORT, config.IP, config.BACKLOG)
      // Unexpected Error handler
      .on('error', (e: NodeJS.ErrnoException) => {
        // RETRY 0: no retry. The error reaches the caller's 'error' listeners,
        //    and the server does not listen.
        if (e.code === 'EADDRINUSE' && config.RETRY !== 0) {
          logWarn(`Address in use ${config.IP}:${config.PORT} -  retrying in ${config.RETRY}ms...`);
          setTimeout(() => {
            server.close();
            server.listen(config.PORT, config.IP);
          }, config.RETRY);
        }
      })

      // Bound to socket
      .on('listening', () => {
        log(`Server listening on ${config.IP}:${config.PORT} serving from "${config.FILEPATH}" `);
      })

      // Connection Listener
      .on('connection', socket => {
        const address = socket.remoteAddress ?? '';
        const action = access.action?.(address) ?? null;
        if (action === 'deny') {
          socket.destroy();
          return;
        }
        const mine = perAddress.get(address) ?? 0;
        const full = open >= config.MAXCONNS;
        if (full || (mine >= config.MAXPERIP && action !== 'allow')) {
          logWarn(`Refused ${address}: ${open} open, ${mine} from this address`);
          access.refused?.(address, full ? 'MAXCONNS' : 'MAXPERIP');
          socket.destroy();
          return;
        }
        open++;
        perAddress.set(address, mine + 1);
        socket.on('close', () => {
          open--;
          const left = (perAddress.get(address) ?? 1) - 1;
          if (left > 0) {
            perAddress.set(address, left);
          } else {
            perAddress.delete(address);
          }
        });
        // No message: an ESP8266 in passthrough mode connects again by itself, and a
        //    message would wait in the Next's UART until its next request.
        socket.setTimeout(config.IDLE, () => {
          log(`Idle for ${config.IDLE}ms: ${address}:${socket.remotePort}`);
          socket.destroy();
        });
        new Session(socket, config, ServerType);
      })

      .on('error', (err) => {
            logError(`throw ${err}`);
          }
      );

  return server;
};
