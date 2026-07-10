import { DataTypes, Model } from 'sequelize';
import sequelize from '../db.ts';

export enum ProjectStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  ON_HOLD = 'on_hold',
}

export enum ProjectPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

class Project extends Model {
  public id!: number;
  public name!: string;
  public description!: string | null;
  public status!: ProjectStatus;
  public priority!: ProjectPriority;
  public deadline!: Date | null;
  public ownerId!: number;
  public Members?: any[];
  public Tasks?: any[];
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Project.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(ProjectStatus)),
      defaultValue: ProjectStatus.ACTIVE,
    },
    priority: {
      type: DataTypes.ENUM(...Object.values(ProjectPriority)),
      defaultValue: ProjectPriority.MEDIUM,
    },
    deadline: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    ownerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Project',
  }
);

export default Project;
