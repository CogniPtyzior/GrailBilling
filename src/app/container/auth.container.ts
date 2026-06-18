/**
 * Auth context composition root.
 */
import { config } from "../../shared/infrastructure/config/env.js";
import { AuthenticateUserUseCase } from "../../contexts/auth/application/use-cases/authenticate-user.use-case.js";
import { CreateUserUseCase } from "../../contexts/auth/application/use-cases/create-user.use-case.js";
import { ListUsersUseCase } from "../../contexts/auth/application/use-cases/list-users.use-case.js";
import { UpdateUserUseCase } from "../../contexts/auth/application/use-cases/update-user.use-case.js";
import { MongooseUserRepository } from "../../contexts/auth/infrastructure/persistence/mongoose/repositories/mongoose-user.repository.js";
import { MongooseTokenEpochStore } from "../../contexts/auth/infrastructure/persistence/mongoose/repositories/mongoose-token-epoch-store.js";
import { BcryptPasswordHasher } from "../../contexts/auth/infrastructure/security/bcrypt-password-hasher.js";
import { JwtTokenService } from "../../contexts/auth/infrastructure/security/jwt-token-service.js";
import { AuthController } from "../../contexts/auth/presentation/http/controllers/auth.controller.js";

export function createAuthContainer() {
  const users = new MongooseUserRepository();
  const tokenEpochs = new MongooseTokenEpochStore();
  const passwords = new BcryptPasswordHasher();
  const tokenService = new JwtTokenService(
    {
      issuer: config.auth.issuer,
      audience: config.auth.audience,
      secret: config.auth.jwtSecret,
      ttlSeconds: config.auth.tokenTtlSeconds
    },
    tokenEpochs
  );

  const authenticateUser = new AuthenticateUserUseCase(
    users,
    passwords,
    tokenService,
    config.auth.tokenTtlSeconds
  );
  const createUser = new CreateUserUseCase(users, passwords);
  const updateUser = new UpdateUserUseCase(users, passwords);
  const listUsers = new ListUsersUseCase(users);

  return {
    authController: new AuthController(authenticateUser, createUser, updateUser, listUsers),
    tokenService,
    userRepository: users
  };
}
