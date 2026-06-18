/**
 * HTTP controller for token issuance and admin user management.
 */
import type { NextFunction, Request, Response } from "express";
import type { ValidatedBodyLocals } from "../../../../../app/middlewares/validation.middleware.js";
import type { AuthenticateUserUseCase } from "../../../application/use-cases/authenticate-user.use-case.js";
import type { CreateUserUseCase } from "../../../application/use-cases/create-user.use-case.js";
import type { ListUsersUseCase } from "../../../application/use-cases/list-users.use-case.js";
import type { UpdateUserUseCase } from "../../../application/use-cases/update-user.use-case.js";
import { UnauthorizedError } from "../../../../../shared/application/errors/unauthorized.error.js";
import { config } from "../../../../../shared/infrastructure/config/env.js";
import { metricsRegistry } from "../../../../../shared/infrastructure/observability/metrics-registry.js";
import type {
  AuthTokenRequestDto,
  CreateUserRequestDto,
  UpdateUserRequestDto
} from "../schemas/auth.schema.js";

export class AuthController {
  constructor(
    private readonly authenticateUser: AuthenticateUserUseCase,
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly listUsersUseCase: ListUsersUseCase
  ) {}

  /**
   * Issues a Bearer token from validated credentials.
   */
  token = async (
    _req: Request,
    res: Response<unknown, ValidatedBodyLocals<AuthTokenRequestDto>>,
    next: NextFunction
  ) => {
    try {
      const token = await this.authenticateUser.execute(res.locals.validatedBody);
      if (config.observability.metricsEnabled) metricsRegistry.recordTokenIssued();
      res.status(200).json(token);
    } catch (error) {
      if (
        config.observability.metricsEnabled &&
        error instanceof UnauthorizedError &&
        error.code === "INVALID_CREDENTIALS"
      ) {
        metricsRegistry.recordInvalidCredentials();
      }
      next(error);
    }
  };

  /**
   * Lists existing API users for the seeded/admin account.
   */
  listUsers = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(200).json({ data: await this.listUsersUseCase.execute() });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Creates a new API user after admin authorization.
   */
  createUser = async (
    _req: Request,
    res: Response<unknown, ValidatedBodyLocals<CreateUserRequestDto>>,
    next: NextFunction
  ) => {
    try {
      const user = await this.createUserUseCase.execute(res.locals.validatedBody);
      res.status(201).json(user);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Updates a user selected by route parameter.
   */
  updateUser = async (
    req: Request,
    res: Response<unknown, ValidatedBodyLocals<UpdateUserRequestDto>>,
    next: NextFunction
  ) => {
    try {
      const actorUserId = req.auth?.userId;
      if (!actorUserId) throw new UnauthorizedError();
      const user = await this.updateUserUseCase.execute({
        actorUserId,
        userId: req.params.userId,
        ...res.locals.validatedBody
      });
      res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  };
}
