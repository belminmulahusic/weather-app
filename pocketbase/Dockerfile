FROM alpine:latest

ENV PB_VERSION=0.21.1

WORKDIR /pb

RUN apk add --no-cache curl unzip \
    && curl -L "https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_amd64.zip" -o pb.zip \
    && unzip pb.zip \
    && rm pb.zip

EXPOSE 8090

CMD ["./pocketbase", "serve", "--http=0.0.0.0:8090"]
