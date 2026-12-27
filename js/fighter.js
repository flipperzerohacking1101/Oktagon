
import * as THREE from "three";

// =====================================
// FIGHTER CLASS
// =====================================

export class Fighter {

    constructor(model, fighterData, playerId) {

        this.model = model;
        this.data = fighterData;
        this.playerId = playerId;

        this.speed = 3.5;

        this.isMoving = false;
        this.isActing = false;
        this.isBlocking = false;

        this.currentAction = "idle";

        this.basePosition = model.position.clone();

        this.animationTime = 0;

        this.originalRotation = model.rotation.y;

        this.parts = [];

        model.traverse(object => {

            if (object.isMesh) {
                this.parts.push({
                    object,
                    originalPosition: object.position.clone(),
                    originalRotation: object.rotation.clone()
                });
            }

        });

    }


    // =================================
    // MOVEMENT
    // =================================

    move(direction, delta) {

        if (this.isActing || this.isBlocking) {
            return;
        }

        const movement = new THREE.Vector3(
            direction.x,
            0,
            direction.z
        );

        if (movement.lengthSq() === 0) {

            this.isMoving = false;
            this.currentAction = "idle";

            return;

        }

        movement.normalize();

        movement.multiplyScalar(
            this.speed * delta
        );

        this.model.position.add(movement);

        this.isMoving = true;
        this.currentAction = "moving";

    }


    // =================================
    // FACE OPPONENT
    // =================================

    faceOpponent(opponent) {

        if (!opponent || this.isActing) return;

        const direction = new THREE.Vector3()
            .subVectors(
                opponent.position,
                this.model.position
            );

        direction.y = 0;

        if (direction.lengthSq() === 0) return;

        const angle = Math.atan2(
            direction.x,
            direction.z
        );

        this.model.rotation.y = angle;

    }


    // =================================
    // IDLE ANIMATION
    // =================================

    idleAnimation(delta) {

        if (this.isMoving || this.isActing) {
            return;
        }

        this.animationTime += delta;

        this.model.position.y =
            Math.abs(
                Math.sin(this.animationTime * 2)
            ) * 0.035;

        this.model.rotation.y +=
            Math.sin(this.animationTime) * 0.0005;

    }


    // =================================
    // MOVEMENT ANIMATION
    // =================================

    movementAnimation(delta) {

        if (!this.isMoving || this.isActing) {
            return;
        }

        this.animationTime += delta;

        const bounce =
            Math.abs(Math.sin(this.animationTime * 10)) * 0.04;

        this.model.position.y = bounce;

    }


    // =================================
    // ACTION ANIMATION
    // =================================

    playAction(actionName, duration = 400) {

        if (this.isActing) return false;

        this.isActing = true;
        this.currentAction = actionName;

        const startTime = performance.now();

        const animateAction = () => {

            if (!this.model) return;

            const elapsed =
                performance.now() - startTime;

            const progress = Math.min(
                elapsed / duration,
                1
            );

            const strength =
                Math.sin(progress * Math.PI);

            switch (actionName) {

                case "jab":
                    this.model.rotation.y +=
                        strength * 0.08;
                    break;

                case "cross":
                    this.model.rotation.y +=
                        strength * 0.12;
                    break;

                case "hook":
                    this.model.rotation.y +=
                        strength * 0.18;
                    break;

                case "uppercut":
                    this.model.position.y =
                        strength * 0.12;
                    break;

                case "kick":
                case "frontKick":
                case "roundKick":
                    this.model.position.y =
                        strength * 0.08;
                    break;

                case "block":
                    this.model.position.y =
                        strength * 0.025;
                    break;

                case "takedown":
                    this.model.position.y =
                        -strength * 0.08;
                    break;

            }

            if (progress < 1) {

                requestAnimationFrame(animateAction);

            } else {

                this.resetPose();

                this.isActing = false;
                this.currentAction = "idle";

            }

        };

        animateAction();

        return true;

    }


    // =================================
    // BLOCK
    // =================================

    setBlocking(blocking) {

        this.isBlocking = Boolean(blocking);

        if (this.isBlocking) {
            this.currentAction = "block";
        } else {
            this.currentAction = "idle";
        }

    }


    // =================================
    // RESET POSE
    // =================================

    resetPose() {

        if (!this.model) return;

        this.model.position.y = 0;

        this.model.rotation.y =
            this.originalRotation;

    }


    // =================================
    // UPDATE
    // =================================

    update(delta, opponent) {

        this.faceOpponent(opponent);

        if (this.isMoving) {
            this.movementAnimation(delta);
        } else if (!this.isActing) {
            this.idleAnimation(delta);
        }

    }


    // =================================
    // TELEPORT / RESET POSITION
    // =================================

    setPosition(x, y, z) {

        this.model.position.set(x, y, z);

    }


    // =================================
    // CLEANUP
    // =================================

    destroy() {

        this.model = null;
        this.parts = [];

    }

}
