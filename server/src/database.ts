import { Sequelize, DataTypes, Model } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'frame_alloc_db',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASS || 'postgres',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'postgres',
    logging: false,
  }
);

// Simulation Model
export class Simulation extends Model {
  public id!: string;
  public name!: string;
  public totalFrames!: number;
  public algorithm!: string;
}

Simulation.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    totalFrames: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    algorithm: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Simulation',
  }
);

// Process Model
export class ProcessModel extends Model {
  public id!: string;
  public simulationId!: string;
  public name!: string;
  public size!: number;
  public priority!: number;
}

ProcessModel.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    simulationId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    size: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    priority: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Process',
  }
);

// Page Reference Model
export class PageReference extends Model {
  public id!: string;
  public simulationId!: string;
  public processId!: string;
  public pageNumber!: number;
  public timestamp!: Date;
}

PageReference.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    simulationId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    processId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    pageNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    timestamp: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    modelName: 'PageReference',
  }
);

// Results Model
export class Result extends Model {
  public id!: string;
  public simulationId!: string;
  public pageFaults!: number;
  public hitRatio!: number;
  public executionTime!: number;
}

Result.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    simulationId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    pageFaults: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    hitRatio: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    executionTime: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Result',
  }
);

// Associations
Simulation.hasMany(ProcessModel, { foreignKey: 'simulationId' });
Simulation.hasMany(PageReference, { foreignKey: 'simulationId' });
Simulation.hasOne(Result, { foreignKey: 'simulationId' });

export default sequelize;
